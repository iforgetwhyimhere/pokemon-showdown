import type { ChosenAction } from '../../../sim/side';
import { toID } from '../../../sim/dex-data';

export const Scripts: ModdedBattleScriptsData = {
	gen: 9,
	init() {
		if (!this.dataCache) return;
		for (const id in this.dataCache.Pokedex) {
			if (this.dataCache.Learnsets[id]?.learnset) {
				const species = this.species.get(id);
				const learnset = this.modData('Learnsets', this.toID(id)).learnset;

				learnset.fishingterrain = ["9L1"];
				learnset.holdhands = ["9L1"];
				learnset.mewing = ["9L1"];
				learnset.epicbeam = ["9L1"];
				learnset.bigbash = ["9L1"];

				const types = species.types || [];
				if (!types.includes('Water') && !types.includes('Steel') && !species.baseForme) {
					learnset.fisheater = ["9L1"];
				}

				if (species.m.diamondhand) {
					learnset.diamondhand = ["9L1"];
				}
				if (species.m.hoenn || species.gen === 3) {
					learnset.hoenn = ["9L1"];
				}
				if (species.m.trans) {
					learnset.trans = ["9L1"];
				}
				if (species.m.bird) {
					learnset.bird = ["9L1"];
					learnset.justthebirdsthesequel = ["9L1"];
				}
				if (species.m.fish) {
					learnset.fish = ["9L1"];
					learnset.fishield = ["9L1"];
				}
			}
		}
	},
	runAction(action: Action) {
		const pokemonOriginalHP = action.pokemon?.hp;
		let residualPokemon: (readonly [Pokemon, number])[] = [];
		// returns whether or not we ended in a callback
		switch (action.choice) {
		case 'start': {
			for (const side of this.sides) {
				if (side.pokemonLeft) side.pokemonLeft = side.pokemon.length;
				this.add('teamsize', side.id, side.pokemon.length);
			}

			this.add('start');

			for (const pokemon of this.getAllPokemon()) {
				this.singleEvent('BattleStart', this.dex.conditions.getByID(pokemon.species.id), pokemon.speciesState, pokemon);
			}

			this.format.onBattleStart?.call(this);
			for (const rule of this.ruleTable.keys()) {
				if ('+*-!'.includes(rule.charAt(0))) continue;
				const subFormat = this.dex.formats.get(rule);
				subFormat.onBattleStart?.call(this);
			}

			for (const side of this.sides) {
				for (let i = 0; i < side.active.length; i++) {
					if (!side.pokemonLeft) {
						// forfeited before starting
						side.active[i] = side.pokemon[i];
						side.active[i].fainted = true;
						side.active[i].hp = 0;
					} else {
						this.actions.switchIn(side.pokemon[i], i);
					}
				}
			}
			this.midTurn = true;
			break;
		}

		case 'move':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.actions.runMove(action.move, action.pokemon, action.targetLoc, {
				sourceEffect: action.sourceEffect, zMove: action.zmove,
				maxMove: action.maxMove, originalTarget: action.originalTarget,
			});
			break;
		case 'megaEvo':
			this.actions.runMegaEvo(action.pokemon);
			break;
		case 'megaEvoX':
			this.actions.runMegaEvoX?.(action.pokemon);
			break;
		case 'megaEvoY':
			this.actions.runMegaEvoY?.(action.pokemon);
			break;
		case 'runDynamax':
			action.pokemon.addVolatile('dynamax');
			action.pokemon.side.dynamaxUsed = true;
			if (action.pokemon.side.allySide) action.pokemon.side.allySide.dynamaxUsed = true;
			break;
		case 'terastallize':
			this.actions.terastallize(action.pokemon);
			break;
		case 'beforeTurnMove':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.debug('before turn callback: ' + action.move.id);
			const target = this.getTarget(action.pokemon, action.move, action.targetLoc);
			if (!target) return false;
			if (!action.move.beforeTurnCallback) throw new Error(`beforeTurnMove has no beforeTurnCallback`);
			action.move.beforeTurnCallback.call(this, action.pokemon, target);
			break;
		case 'priorityChargeMove':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.debug('priority charge callback: ' + action.move.id);
			if (!action.move.priorityChargeCallback) throw new Error(`priorityChargeMove has no priorityChargeCallback`);
			action.move.priorityChargeCallback.call(this, action.pokemon);
			break;

		case 'event':
			this.runEvent(action.event!, action.pokemon);
			break;
		case 'team':
			if (action.index === 0) {
				action.pokemon.side.pokemon = [];
			}
			action.pokemon.side.pokemon.push(action.pokemon);
			action.pokemon.position = action.index;
			// we return here because the update event would crash since there are no active pokemon yet
			return;

		case 'pass':
			return;
		case 'instaswitch':
		case 'switch':
			if (action.choice === 'switch' && action.pokemon.status) {
				this.singleEvent('CheckShow', this.dex.abilities.getByID('naturalcure' as ID), null, action.pokemon);
			}
			this.actions.switchIn(action.target, action.pokemon.position, action.sourceEffect);
			break;
		case 'revivalblessing':
			action.pokemon.side.pokemonLeft++;
			if (action.target.position < action.pokemon.side.active.length) {
				this.queue.addChoice({
					choice: 'instaswitch',
					pokemon: action.target,
					target: action.target,
				});
			}
			action.target.fainted = false;
			action.target.faintQueued = false;
			action.target.subFainted = false;
			action.target.status = '';
			action.target.hp = 1; // Needed so hp functions works
			action.target.sethp(action.target.maxhp / 2);
			this.add('-heal', action.target, action.target.getHealth, '[from] move: Revival Blessing');
			action.pokemon.side.removeSlotCondition(action.pokemon, 'revivalblessing');
			break;
		case 'runSwitch':
			this.actions.runSwitch(action.pokemon);
			break;
		case 'shift':
			if (!action.pokemon.isActive) return false;
			if (action.pokemon.fainted) return false;
			this.swapPosition(action.pokemon, 1);
			break;

		case 'beforeTurn':
			this.eachEvent('BeforeTurn');
			break;
		case 'residual':
			this.add('');
			this.clearActiveMove(true);
			this.updateSpeed();
			residualPokemon = this.getAllActive().map(pokemon => [pokemon, pokemon.hp] as const);
			this.fieldEvent('Residual');
			if (!this.ended) this.add('upkeep');
			break;
		}

		// Gen 4 and earlier: clear active move so Mold Breaker doesn't allow hazards to bypass Clear Body and Levitate
		if (this.gen <= 4) this.clearActiveMove();

		// phazing (Roar, etc)
		for (const side of this.sides) {
			for (const pokemon of side.active) {
				if (pokemon.forceSwitchFlag) {
					if (pokemon.hp) this.actions.dragIn(pokemon.side, pokemon.position);
					pokemon.forceSwitchFlag = false;
				}
			}
		}

		if (this.gen > 4) this.clearActiveMove();

		// fainting

		let nextAction = this.queue.peek();
		const isSwitch = ['switch', 'instaswitch'].includes(action.choice);
		// In Gen 2, there are no faint checks between switches.
		const deferFaintsUntilAfterSwitches = this.gen === 2 && isSwitch &&
			!!nextAction && ['switch', 'instaswitch'].includes(nextAction.choice);

		if (!deferFaintsUntilAfterSwitches) {
			// In Gen 4, there are no win checks between simultaneous switches replacing fainted Pokemon.
			const deferWinForReplacementBatch = this.gen === 4 &&
				action.choice === 'instaswitch' && nextAction?.choice === 'instaswitch';
			// In Gen 4, there are no win checks during a U-turn switch until its ability activates.
			const deferWinForPivotAbility = this.gen === 4 && action.choice === 'instaswitch' &&
				!!action.sourceEffect && nextAction?.choice === 'runSwitch';
			const checkWin = !(deferWinForReplacementBatch || deferWinForPivotAbility);
			this.resolveFaints({ checkWinIfNoFaints: checkWin, checkWin });
		}
		if (this.ended) return true;

		// switching (fainted pokemon, U-turn, Baton Pass, etc)

		nextAction = this.queue.peek();

		// In Gen 3, switching in after a Pokemon faints is done after every switch.
		const checkFaintedAfterSwitch = this.gen === 3 && isSwitch;
		// In Gen 3 or earlier, switching in after a Pokemon faints is done after every move,
		// rather than only at the end of the turn.
		const checkFaintedAfterMoves = this.gen <= 3 && !!nextAction && ['move', 'residual'].includes(nextAction.choice);
		// In Gen 4, finish replacing fainted Pokemon before running queued switch-in effects.
		const replacementBatchFinished = this.gen === 4 && action.choice === 'instaswitch' &&
			!!nextAction && nextAction.choice !== 'instaswitch' && this.queue.peek(true)?.choice === 'runSwitch';

		if (!nextAction || checkFaintedAfterSwitch || checkFaintedAfterMoves || replacementBatchFinished) {
			this.checkFainted();
		} else if (['megaEvo', 'megaEvoX', 'megaEvoY'].includes(action.choice) && this.gen === 7) {
			this.eachEvent('Update');
			// In Gen 7, the action order is recalculated for a Pokémon that mega evolves.
			for (const [i, queuedAction] of this.queue.list.entries()) {
				if (queuedAction.pokemon === action.pokemon && queuedAction.choice === 'move') {
					this.queue.list.splice(i, 1);
					queuedAction.mega = 'done';
					this.queue.insertChoice(queuedAction, true);
					break;
				}
			}
			return false;
		}

		if (this.gen >= 5 && action.choice !== 'start' && nextAction?.choice !== 'instaswitch') {
			this.eachEvent('Update');
			for (const [pokemon, originalHP] of residualPokemon) {
				this.runEvent('EmergencyExit', pokemon, undefined, undefined, originalHP);
			}
		}

		if (action.choice === 'runSwitch') {
			this.runEvent('EmergencyExit', action.pokemon, undefined, undefined, pokemonOriginalHP!);
		}

		const switches = this.sides.map(
			side => side.active.some(pokemon => pokemon && !!pokemon.switchFlag)
		);

		for (let i = 0; i < this.sides.length; i++) {
			let reviveSwitch = false; // Used to ignore the fake switch for Revival Blessing
			if (switches[i] && !this.canSwitch(this.sides[i])) {
				for (const pokemon of this.sides[i].active) {
					if (this.sides[i].slotConditions[pokemon.position]['revivalblessing']) {
						reviveSwitch = true;
						continue;
					}
					pokemon.switchFlag = false;
				}
				if (!reviveSwitch) switches[i] = false;
			} else if (switches[i]) {
				for (const pokemon of this.sides[i].active) {
					if (pokemon.hp && pokemon.switchFlag && pokemon.switchFlag !== 'revivalblessing') {
						this.actions.runPursuitActivation(pokemon);
						if (this.ended) return true;
						if (pokemon.fainted) {
							switches[i] = this.sides[i].active.some(sidePokemon => sidePokemon && !!sidePokemon.switchFlag);
						}
					}
				}
			}
		}

		for (const playerSwitch of switches) {
			if (playerSwitch) {
				this.makeRequest('switch');
				return true;
			}
		}

		if (this.gen < 5 && action.choice !== 'start' && !isSwitch) {
			this.eachEvent('Update');
		}

		nextAction = this.queue.peek();

		if (this.gen >= 8 && nextAction && ['move', 'runDynamax'].includes(nextAction.choice)) {
			// In gen 8, speed is updated dynamically so update the queue's speed properties and sort it.
			this.updateSpeed();
			for (const queueAction of this.queue.list) {
				if (queueAction.pokemon) this.getActionSpeed(queueAction);
			}
			this.queue.sort();
		}

		return false;
	},
	queue: {
		resolveAction(action: ActionChoice, midTurn = false): Action[] {
			if (!action) throw new Error(`Action not passed to resolveAction`);
			if (action.choice === 'pass') return [];
			const actions = [action];

			if (!action.side && action.pokemon) action.side = action.pokemon.side;
			if (!action.move && action.moveid) action.move = this.battle.dex.getActiveMove(action.moveid);
			if (!action.order) {
				const orders: { [choice: string]: number } = {
					team: 1,
					start: 2,
					instaswitch: 3,
					beforeTurn: 4,
					beforeTurnMove: 5,
					revivalblessing: 6,
					epicbeam: 6,

					runUnnerve: 100,
					runSwitch: 101,
					runPrimal: 102,
					switch: 103,
					megaEvo: 104,
					megaEvoX: 104,
					megaEvoY: 104,
					runDynamax: 105,
					terastallize: 106,
					priorityChargeMove: 107,

					shift: 200,
					// default is 200 (for moves)

					residual: 300,
				};
				if (action.choice in orders) {
					action.order = orders[action.choice];
				} else {
					action.order = 200;
					if (!['move', 'event'].includes(action.choice)) {
						throw new Error(`Unexpected orderless action ${action.choice}`);
					}
				}
			}
			if (!midTurn) {
				if (action.choice === 'move') {
					if (!action.maxMove && !action.zmove && action.move.beforeTurnCallback) {
						actions.unshift(...this.resolveAction({
							choice: 'beforeTurnMove', pokemon: action.pokemon, move: action.move, targetLoc: action.targetLoc,
						}));
					}
					if (action.mega && !action.pokemon.isSkyDropped()) {
						actions.unshift(...this.resolveAction({
							choice: 'megaEvo',
							pokemon: action.pokemon,
						}));
					}
					if (action.megax && !action.pokemon.isSkyDropped()) {
						actions.unshift(...this.resolveAction({
							choice: 'megaEvoX',
							pokemon: action.pokemon,
						}));
					}
					if (action.megay && !action.pokemon.isSkyDropped()) {
						actions.unshift(...this.resolveAction({
							choice: 'megaEvoY',
							pokemon: action.pokemon,
						}));
					}
					if (action.terastallize && !action.pokemon.terastallized) {
						actions.unshift(...this.resolveAction({
							choice: 'terastallize',
							pokemon: action.pokemon,
						}));
					}
					if (action.maxMove && !action.pokemon.volatiles['dynamax']) {
						actions.unshift(...this.resolveAction({
							choice: 'runDynamax',
							pokemon: action.pokemon,
						}));
					}
					if (!action.maxMove && !action.zmove && action.move.priorityChargeCallback) {
						actions.unshift(...this.resolveAction({
							choice: 'priorityChargeMove',
							pokemon: action.pokemon,
							move: action.move,
						}));
					}
					action.fractionalPriority = this.battle.runEvent('FractionalPriority', action.pokemon, null, action.move, 0);
				} else if (['switch', 'instaswitch'].includes(action.choice)) {
					if (typeof action.pokemon.switchFlag === 'string') {
						action.sourceEffect = this.battle.dex.moves.get(action.pokemon.switchFlag as ID) as any;
					}
					action.pokemon.switchFlag = false;
				}
			}

			const deferPriority = this.battle.gen === 7 && action.mega && action.mega !== 'done';
			if (action.move) {
				let target = null;
				action.move = this.battle.dex.getActiveMove(action.move);

				if (!action.targetLoc) {
					target = this.battle.getRandomTarget(action.pokemon, action.move);
					// TODO: what actually happens here?
					if (target) action.targetLoc = action.pokemon.getLocOf(target);
				}
				action.originalTarget = action.pokemon.getAtLoc(action.targetLoc);
			}
			if (!deferPriority) this.battle.getActionSpeed(action);
			return actions as any;
		},
	},
	actions: {
		canTerastallize(pokemon: Pokemon) {
			if (pokemon.getItem().zMove || pokemon.canMegaEvo || this.dex.gen !== 9 || pokemon.volatiles['bigbutton']) {
				return null;
			}
			return pokemon.teraType;
		},

		terastallize(pokemon: Pokemon) {
			if (pokemon.volatiles['bigbutton']) return;
			if (pokemon.illusion && ['Ogerpon', 'Terapagos'].includes(pokemon.illusion.species.baseSpecies)) {
				this.battle.singleEvent('End', this.dex.abilities.get('Illusion'), pokemon.abilityState, pokemon);
			}

			let type = pokemon.teraType;
			let canTera = false;
			if (pokemon.hasAbility('ilovefishing')) {
				canTera = true;
				type = 'Water';
			}
			if (pokemon.hasAbility('racersspirit')) {
				canTera = true;
				type = 'Steel';
			}
			if (pokemon.species.id === 'boogerponclownerstone' && type === 'Grass') {
				canTera = true;
				type = 'Silly';
			}
			if (type === 'Bug' || canTera) {
				this.battle.add('-terastallize', pokemon, type);
				pokemon.terastallized = type;
				for (const ally of pokemon.side.pokemon) {
					if (ally.teraType === 'Bug') ally.canTerastallize = null;
				}
				pokemon.addedType = '';
				pokemon.knownType = true;
				pokemon.apparentType = type;
				if (pokemon.species.id === 'boogerponclownerstone') {
					pokemon.formeChange('boogerponclownerstonetera', null, true);
				}
				if (pokemon.species.name === 'Terapagos-Terastal' && type === 'Stellar') {
					pokemon.formeChange('Terapagos-Stellar', null, true);
					pokemon.baseMaxhp = Math.floor(Math.floor(
						2 * pokemon.species.baseStats['hp'] + pokemon.set.ivs['hp'] + Math.floor(pokemon.set.evs['hp'] / 4) + 100
					) * pokemon.level / 100 + 10);
					const newMaxHP = pokemon.baseMaxhp;
					pokemon.hp = newMaxHP - (pokemon.maxhp - pokemon.hp);
					pokemon.maxhp = newMaxHP;
					this.battle.add('-heal', pokemon, pokemon.getHealth, '[silent]');
				}
				this.battle.runEvent('AfterTerastallization', pokemon);
			} else pokemon.addVolatile('bigbutton');
		},

		modifyDamage(
			baseDamage: number, pokemon: Pokemon, target: Pokemon, move: ActiveMove, suppressMessages = false
		) {
			const tr = this.battle.trunc;
			if (!move.type) move.type = '???';
			const type = move.type;

			baseDamage += 2;

			if (move.spreadHit) {
			// multi-target modifier (doubles only)
				const spreadModifier = this.battle.gameType === 'freeforall' ? 0.5 : 0.75;
				this.battle.debug(`Spread modifier: ${spreadModifier}`);
				baseDamage = this.battle.modify(baseDamage, spreadModifier);
			} else if (move.multihitType === 'parentalbond' && move.hit > 1) {
			// Parental Bond modifier
				const bondModifier = this.battle.gen > 6 ? 0.25 : 0.5;
				this.battle.debug(`Parental Bond modifier: ${bondModifier}`);
				baseDamage = this.battle.modify(baseDamage, bondModifier);
				// @ts-expect-error custom ability
			} else if (move.multihitType === 'bestfriends') {
				this.battle.debug(`Parental Bond modifier: 0.33`);
				baseDamage = this.battle.modify(baseDamage, 0.33);
			}

			// weather modifier
			baseDamage = this.battle.priorityEvent('WeatherModifyDamage', pokemon, target, move, baseDamage);

			// crit - not a modifier
			const isCrit = target.getMoveHitData(move).crit;
			if (isCrit) {
				baseDamage = tr(baseDamage * (move.critModifier || (this.battle.gen >= 6 ? 1.5 : 2)));
			}

			// random factor - also not a modifier
			baseDamage = this.battle.randomizer(baseDamage);

			// STAB
			// The "???" type never gets STAB
			// Not even if you Roost in Gen 4 and somehow manage to use
			// Struggle in the same turn.
			// (On second thought, it might be easier to get a MissingNo.)
			if (type !== '???') {
				let stab: number | [number, number] = 1;

				const isSTAB = move.forceSTAB || pokemon.hasType(type) || pokemon.getTypes(false, true).includes(type);
				if (isSTAB) {
					stab = 1.5;
				}

				// The Stellar tera type makes this incredibly confusing
				// If the move's type does not match one of the user's base types,
				// the Stellar tera type applies a one-time 1.2x damage boost for that type.
				//
				// If the move's type does match one of the user's base types,
				// then the Stellar tera type applies a one-time 2x STAB boost for that type,
				// and then goes back to using the regular 1.5x STAB boost for those types.
				if (pokemon.terastallized === 'Stellar') {
					if (!pokemon.stellarBoostedTypes.includes(type) || move.stellarBoosted) {
						stab = isSTAB ? 2 : [4915, 4096];
						move.stellarBoosted = true;
						if (pokemon.species.name !== 'Terapagos-Stellar') {
							pokemon.stellarBoostedTypes.push(type);
						}
					}
				} else {
					if (pokemon.terastallized === type && pokemon.getTypes(false, true).includes(type)) {
						stab = 2;
					}
					stab = this.battle.runEvent('ModifySTAB', pokemon, target, move, stab);
				}

				baseDamage = this.battle.modify(baseDamage, stab);
			}

			// types
			let typeMod = target.runEffectiveness(move);
			typeMod = this.battle.clampIntRange(typeMod, -6, 6);
			target.getMoveHitData(move).typeMod = typeMod;
			if (typeMod > 0) {
				if (!suppressMessages) this.battle.add('-supereffective', target);

				for (let i = 0; i < typeMod; i++) {
					baseDamage *= 2;
				}
			}
			if (typeMod < 0) {
				if (!suppressMessages) this.battle.add('-resisted', target);

				for (let i = 0; i > typeMod; i--) {
					baseDamage = tr(baseDamage / 2);
				}
			}

			if (isCrit && !suppressMessages) this.battle.add('-crit', target);

			if (pokemon.status === 'brn' && move.category === 'Physical' && !pokemon.hasAbility('guts')) {
				if (this.battle.gen < 6 || move.id !== 'facade') {
					baseDamage = this.battle.modify(baseDamage, 0.5);
				}
			}

			// Final modifier. Modifiers that modify damage after min damage check, such as Life Orb.
			baseDamage = this.battle.runEvent('ModifyDamage', pokemon, target, move, baseDamage);

			const bypassProtect = target.getMoveHitData(move).bypassProtect;
			if (bypassProtect) {
				baseDamage = this.battle.modify(baseDamage, 0.25);
				if (bypassProtect !== true && bypassProtect.effectType === 'Ability') {
					this.battle.add('-ability', pokemon, bypassProtect.name);
				}
				this.battle.add('-zbroken', target);
			}

			// Generation 6-7 moves the check for minimum 1 damage after the final modifier...
			if (this.battle.gen !== 5 && !baseDamage) return 1;

			// ...but 16-bit truncation happens even later, and can truncate to 0
			return tr(baseDamage, 16);
		},

		getZMove(move: Move, pokemon: Pokemon, skipChecks?: boolean): string | undefined {
			const Z_MOVES: { readonly [k: string]: string } = {
				Poison: "Acid Downpour",
				Fighting: "All-Out Pummeling",
				Dark: "Black Hole Eclipse",
				Grass: "Bloom Doom",
				Normal: "Breakneck Blitz",
				Rock: "Continental Crush",
				Steel: "Corkscrew Crash",
				Dragon: "Devastating Drake",
				Electric: "Gigavolt Havoc",
				Water: "Hydro Vortex",
				Fire: "Inferno Overdrive",
				Ghost: "Never-Ending Nightmare",
				Bug: "Savage Spin-Out",
				Psychic: "Shattered Psyche",
				Ice: "Subzero Slammer",
				Flying: "Supersonic Skystrike",
				Ground: "Tectonic Rage",
				Fairy: "Twinkle Tackle",
				Stellar: "Tera Triple Basedball Barrage",
			};
			const item = pokemon.getItem();
			if (!skipChecks) {
				if (pokemon.side.zMoveUsed) return;
				if (!item.zMove) return;
				if (item.itemUser && !item.itemUser.includes(pokemon.species.name)) return;
				const moveData = pokemon.getMoveData(move);
				// Draining the PP of the base move prevents the corresponding Z-move from being used.
				if (!moveData?.pp) return;
			}

			if (item.zMoveFrom) {
				if (move.name === item.zMoveFrom) return item.zMove as string;
			} else if (item.zMove === true) {
				if (move.type === item.zMoveType || item.name === 'Stellarium Z') {
					if (move.category === "Status") {
						return move.name;
					} else if (move.zMove?.basePower) {
						if (item.name === 'Stellarium Z') return "Tera Triple Basedball Barrage";
						else return Z_MOVES[move.type];
					}
				}
			}
		},

		getActiveZMove(move: Move, pokemon: Pokemon): ActiveMove {
			const Z_MOVES: { readonly [k: string]: string } = {
				Poison: "Acid Downpour",
				Fighting: "All-Out Pummeling",
				Dark: "Black Hole Eclipse",
				Grass: "Bloom Doom",
				Normal: "Breakneck Blitz",
				Rock: "Continental Crush",
				Steel: "Corkscrew Crash",
				Dragon: "Devastating Drake",
				Electric: "Gigavolt Havoc",
				Water: "Hydro Vortex",
				Fire: "Inferno Overdrive",
				Ghost: "Never-Ending Nightmare",
				Bug: "Savage Spin-Out",
				Psychic: "Shattered Psyche",
				Ice: "Subzero Slammer",
				Flying: "Supersonic Skystrike",
				Ground: "Tectonic Rage",
				Fairy: "Twinkle Tackle",
				Stellar: "Tera Triple Basedball Barrage",
			};
			let item;
			if (pokemon) {
				item = pokemon.getItem();
				if (move.name === item.zMoveFrom) {
					const zMove = this.dex.getActiveMove(item.zMove as string);
					zMove.isZOrMaxPowered = true;
					return zMove;
				}
			}

			if (move.category === 'Status') {
				const zMove = this.dex.getActiveMove(move);
				zMove.isZ = true;
				zMove.isZOrMaxPowered = true;
				return zMove;
			}
			let zMove = this.dex.getActiveMove(Z_MOVES[move.type]);
			if (item?.name === 'Stellarium Z') zMove = this.dex.getActiveMove("Tera Triple Basedball Barrage");
			zMove.basePower = move.zMove!.basePower!;
			zMove.category = move.category;
			// copy the priority for Quick Guard
			zMove.priority = move.priority;
			zMove.isZOrMaxPowered = true;
			return zMove;
		},

		canZMove(pokemon: Pokemon) {
			if (pokemon.side.zMoveUsed ||
				(pokemon.transformed &&
					(pokemon.species.isMega || pokemon.species.isPrimal || pokemon.species.forme === "Ultra"))
			) return;
			const item = pokemon.getItem();
			if (!item.zMove) return;
			if (item.itemUser && !item.itemUser.includes(pokemon.species.name)) return;
			let atLeastOne = false;
			let mustStruggle = true;
			const zMoves: ZMoveOptions = [];
			for (const moveSlot of pokemon.moveSlots) {
				if (moveSlot.pp <= 0) {
					zMoves.push(null);
					continue;
				}
				if (!moveSlot.disabled) {
					mustStruggle = false;
				}
				const move = this.dex.moves.get(moveSlot.move);
				let zMoveName = this.getZMove(move, pokemon, true) || '';
				if (zMoveName) {
					const zMove = this.dex.moves.get(zMoveName);
					if (!zMove.isZ && zMove.category === 'Status') zMoveName = "Z-" + zMoveName;
					zMoves.push({ move: zMoveName, target: zMove.target });
				} else {
					zMoves.push(null);
				}
				if (zMoveName) atLeastOne = true;
			}
			if (atLeastOne && !mustStruggle) return zMoves;
		},
	},
	side: {
		getChoice() {
			if (this.choice.actions.length > 1 && this.choice.actions.every(action => action.choice === 'team')) {
				return `team ` + this.choice.actions.map(action => action.pokemon!.position + 1).join(', ');
			}
			return this.choice.actions.map(action => {
				switch (action.choice) {
				case 'move':
					let details = ``;
					if (action.targetLoc && this.active.length > 1) details += ` ${action.targetLoc > 0 ? '+' : ''}${action.targetLoc}`;
					if (action.mega) details += (action.pokemon!.item === 'ultranecroziumz' ? ` ultra` : ` mega`);
					if (action.zmove) details += ` zmove`;
					if (action.maxMove) details += ` dynamax`;
					if (action.terastallize) details += ` terastallize`;
					return `move ${action.moveid!}${details}`;
				case 'switch':
				case 'instaswitch':
				case 'revivalblessing':
				// @ts-expect-error format specific move action
				case 'epicbeam':
					return `switch ${action.target!.position + 1}`;
				case 'team':
					return `team ${action.pokemon!.position + 1}`;
				default:
					return action.choice;
				}
			}).join(', ');
		},
		chooseSwitch(slotText?: string) {
			if (this.requestState !== 'move' && this.requestState !== 'switch') {
				return this.emitChoiceError(`Can't switch: You need a ${this.requestState} response`);
			}
			const index = this.getChoiceIndex();
			if (index >= this.active.length) {
				if (this.requestState === 'switch') {
					return this.emitChoiceError(`Can't switch: You sent more switches than Pokémon that need to switch`);
				}
				return this.emitChoiceError(`Can't switch: You sent more choices than unfainted Pokémon`);
			}
			const pokemon = this.active[index];
			let slot;
			if (!slotText) {
				if (this.requestState !== 'switch') {
					return this.emitChoiceError(`Can't switch: You need to select a Pokémon to switch in`);
				}
				if (this.slotConditions[pokemon.position]['revivalblessing']) {
					slot = 0;
					while (!this.pokemon[slot].fainted) slot++;
				} else if (this.slotConditions[pokemon.position]['epicbeam']) {
					slot = 0;
					while (this.pokemon[slot].fainted) slot++;
				} else {
					if (!this.choice.forcedSwitchesLeft) return this.choosePass();
					slot = this.active.length;
					while (this.choice.switchIns.has(slot) || this.pokemon[slot].fainted) slot++;
				}
			} else {
				slot = parseInt(slotText) - 1;
			}
			if (isNaN(slot) || slot < 0) {
				// maybe it's a name/species id!
				slot = -1;
				for (const [i, mon] of this.pokemon.entries()) {
					if (slotText!.toLowerCase() === mon.name.toLowerCase() || toID(slotText) === mon.species.id) {
						slot = i;
						break;
					}
				}
				if (slot < 0) {
					return this.emitChoiceError(`Can't switch: You do not have a Pokémon named "${slotText!}" to switch to`);
				}
			}
			if (slot >= this.pokemon.length) {
				return this.emitChoiceError(`Can't switch: You do not have a Pokémon in slot ${slot + 1} to switch to`);
			} else if (slot < this.active.length && !this.slotConditions[pokemon.position]['revivalblessing']) {
				return this.emitChoiceError(`Can't switch: You can't switch to an active Pokémon`);
			} else if (slot < this.active.length && !this.slotConditions[pokemon.position]['epicbeam']) {
				return this.emitChoiceError(`Can't switch: You can't switch to an active Pokémon`);
			} else if (this.choice.switchIns.has(slot)) {
				return this.emitChoiceError(`Can't switch: The Pokémon in slot ${slot + 1} can only switch in once`);
			}
			const targetPokemon = this.pokemon[slot];

			// console.log("pokemon: " + pokemon.baseSpecies + "\ntargetPokemon: " + targetPokemon.baseSpecies + "\nindex: " + index + "\nslot: " + slot + "\npokemon.position: " + pokemon.position);
			if (this.slotConditions[pokemon.position]['revivalblessing']) {
				if (!targetPokemon.fainted) {
					return this.emitChoiceError(`Can't switch: You have to pass to a fainted Pokémon`);
				}
				// Should always subtract, but stop at 0 to prevent errors.
				this.choice.forcedSwitchesLeft = this.battle.clampIntRange(this.choice.forcedSwitchesLeft - 1, 0);
				pokemon.switchFlag = false;
				this.choice.actions.push({
					choice: 'revivalblessing',
					pokemon,
					target: targetPokemon,
				} as ChosenAction);
				return true;
			}

			if (this.slotConditions[pokemon.position]['epicbeam']) {
				if (targetPokemon.fainted) {
					return this.emitChoiceError(`Can't switch: You have to sacrifice an unfainted Pokémon`);
				}
				// Should always subtract, but stop at 0 to prevent errors.
				this.choice.forcedSwitchesLeft = this.battle.clampIntRange(this.choice.forcedSwitchesLeft - 1, 0);
				pokemon.switchFlag = false;
				this.battle.faint(targetPokemon, targetPokemon, this.battle.dex.moves.get('epicbeam') as any);
				this.choice.actions.push({
					choice: 'epicbeam' as any,
					pokemon,
					target: targetPokemon,
				} as ChosenAction);
				return true;
			}

			if (targetPokemon.fainted) {
				return this.emitChoiceError(`Can't switch: You can't switch to a fainted Pokémon`);
			}

			if (this.requestState === 'move') {
				if (pokemon.trapped) {
					return this.emitChoiceError(`Can't switch: The active Pokémon is trapped`, { pokemon, update: req => {
						let updated = false;
						if (req.maybeTrapped) {
							delete req.maybeTrapped;
							updated = true;
						}
						if (!req.trapped) {
							req.trapped = true;
							updated = true;
						}
						return updated;
					} });
				} else if (pokemon.maybeTrapped) {
					this.choice.cantUndo = this.choice.cantUndo || pokemon.isLastActive();
				}
			} else if (this.requestState === 'switch') {
				if (!this.choice.forcedSwitchesLeft) {
					throw new Error(`Player somehow switched too many Pokemon`);
				}
				this.choice.forcedSwitchesLeft--;
			}

			this.choice.switchIns.add(slot);

			this.choice.actions.push({
				choice: (this.requestState === 'switch' ? 'instaswitch' : 'switch'),
				pokemon,
				target: targetPokemon,
			} as ChosenAction);

			return true;
		},
		canDynamaxNow(): boolean {
			if (this.battle.gen === 9) return false;
			return true;
		},
		// @ts-expect-error it only errors on the first one, i guess
		addFishingTokens(this: Side, amount: number) {
			if (amount === 0 || Number.isNaN(amount)) return false;
			if (!this.sideConditions['fishingTokens']) {
				this.addSideCondition('fishingTokens');
				// @ts-expect-error we just created it
				this.sideConditions['fishingTokens'].count = 0;
			}
			this.sideConditions['fishingTokens'].count += amount;
			const word = (amount === 1) ? 'token was' : 'tokens were';
			this.battle.add('-message', `${amount} fishing ${word} added to ${this.name}'s side!`);
			this.battle.hint(`They now have ${this.sideConditions['fishingTokens']?.count} tokens.`);
		},
		removeFishingTokens(this: Side, amount: number) {
			if (!this.sideConditions['fishingTokens']) {
				this.addSideCondition('fishingTokens');
				// @ts-expect-error we just created it
				this.sideConditions['fishingTokens'].count = 0;
			}
			if (amount === 0 || Number.isNaN(amount) || amount > this.sideConditions['fishingTokens']?.count) return false;
			this.sideConditions['fishingTokens'].count -= amount;
			const word = (amount === 1) ? 'token was' : 'tokens were';
			this.battle.add('-message', `${amount} fishing ${word} removed from ${this.name}'s side!`);
			this.battle.hint(`They now have ${this.sideConditions['fishingTokens']?.count} tokens.`);
			if (this.battle.field.isWeather('acidrain')) (this as any).removeFishingToken();
			return true;
		},
		removeFishingToken(this: Side) {
			if (!this.sideConditions['fishingTokens']) {
				this.addSideCondition('fishingTokens');
				// @ts-expect-error we just created it
				this.sideConditions['fishingTokens'].count = 0;
			}
			if (this.sideConditions['fishingTokens'].count < 1) return false;
			this.sideConditions['fishingTokens'].count -= 1;
			this.battle.add('-message', `1 fishing token was removed from ${this.name}'s side!`);
			this.battle.hint(`They now have ${this.sideConditions['fishingTokens']?.count} tokens.`);
			return true;
		},
		addSideCondition(
			status: string | Condition, source: Pokemon | 'debug' | null = null, sourceEffect: Effect | null = null
		): boolean {
			if (!source && this.battle.event?.target) source = this.battle.event.target;
			if (source === 'debug') source = this.active[0];
			if (!source) throw new Error(`setting sidecond without a source`);
			if (!source.getSlot) source = (source as any as Side).active[0];

			status = this.battle.dex.conditions.get(status);
			if (this.sideConditions[status.id]) {
				if (!(status as any).onSideRestart) return false;
				return this.battle.singleEvent('SideRestart', status, this.sideConditions[status.id], this, source, sourceEffect);
			}
			this.sideConditions[status.id] = {
				id: status.id,
				target: this,
				source,
				sourceSlot: source.getSlot(),
				duration: status.duration,
				effectOrder: 0,
			};
			if (status.durationCallback) {
				this.sideConditions[status.id].duration =
					status.durationCallback.call(this.battle, this.active[0], source, sourceEffect);
			}
			if (source.hasAbility('unitedparty') && status.duration && source.m.copen) {
				const dur = status.id === 'tailwind' ? Math.floor(source.m.copen / 2) : source.m.copen;
				let cond = this.sideConditions[status.id].duration;
				if (!cond) {
					cond = dur;
				} else {
					cond += dur;
				}
				if (!this.battle.singleEvent('SideStart', status, this.sideConditions[status.id], this, source, sourceEffect)) {
					delete this.sideConditions[status.id];
					return false;
				}
			}
			this.battle.runEvent('SideConditionStart', source, source, status);
			return true;
		},
	},
	pokemon: {
		isGrounded(negateImmunity = false) {
			if ('gravity' in this.battle.field.pseudoWeather) return true;
			if ('ingrain' in this.volatiles && this.battle.gen >= 4) return true;
			if ('smackdown' in this.volatiles) return true;
			const item = (this.ignoringItem() ? '' : this.item);
			if (item === 'ironball' || item === 'ironfist') return true;
			// If a Fire/Flying type uses Burn Up and Roost, it becomes ???/Flying-type, but it's still grounded.
			if (!negateImmunity && this.hasType('Flying') && !('roost' in this.volatiles)) return false;
			if (
				this.hasAbility(['levitate', 'impalpable', 'shieldsup']) &&
				!this.battle.suppressingAbility(this)) return null;
			if ('magnetrise' in this.volatiles) return false;
			if ('telekinesis' in this.volatiles) return false;
			return item !== 'airballoon';
		},
		effectiveWeather(this: Pokemon, sourceEffect?: Effect, message?: string | boolean) {
			const weather = this.battle.field.effectiveWeather();
			switch (weather) {
			case 'sunnyday':
			case 'raindance':
			case 'desolateland':
			case 'primordialsea':
				if (this.hasItem('utilityumbrella')) return '';
			}
			// TODO: check interactions of Mega Sol with Utility Umbrella and Desolate Land

			if (this.hasAbility('lemongasour') && weather !== 'acidrain') {
				if (message) this.battle.add('-activate', this, 'ability: Lemonga Sour');
				return 'acidrain' as ID;
			}
			return weather;
		},
		recalculateStats(this: Pokemon) {
			const set = this.set;
			const nature = this.battle.dex.natures.get(set.nature);
			for (const statName of ['atk', 'def', 'spa', 'spd', 'spe'] as const) {
				let value = Math.trunc(Math.trunc(
					2 * this.baseSpecies.baseStats[statName] + set.ivs[statName] + Math.trunc(set.evs[statName] / 4)
				) * this.level / 100 + 5);
				if (nature.plus === statName) value = Math.trunc(value * 1.1);
				else if (nature.minus === statName) value = Math.trunc(value * 0.9);
				this.storedStats[statName] = value;
			}
		},
	},
	field: {
		inherit: true,
		setWeather(status: string | Condition, source: Pokemon | 'debug' | null = null, sourceEffect: Effect | null = null) {
			console.log(status);
			status = this.battle.dex.conditions.get(status);
			if (!sourceEffect && this.battle.effect) sourceEffect = this.battle.effect;
			if (!source && this.battle.event?.target) source = this.battle.event.target;
			if (source === 'debug') source = this.battle.sides[0].active[0];

			if (this.weather === status.id) {
				if (sourceEffect?.effectType === 'Ability') {
					if (this.battle.gen > 5 || this.weatherState.duration === 0) {
						return false;
					}
				} else if (this.battle.gen > 2 || status.id === 'sandstorm') {
					return false;
				}
			}
			if (source) {
				const result = this.battle.runEvent('SetWeather', source, source, status);
				if (!result) {
					if (result === false) {
						if ((sourceEffect as Move)?.weather) {
							this.battle.add('-fail', source, sourceEffect, '[from] ' + this.weather);
						} else if (sourceEffect?.effectType === 'Ability') {
							this.battle.add('-ability', source, sourceEffect, '[from] ' + this.weather, '[fail]');
						}
					}
					return null;
				}
			}
			const prevWeather = this.weather;
			const prevWeatherState = this.weatherState;
			this.weather = status.id;
			this.weatherState = this.battle.initEffectState({ id: status.id });
			if (source) {
				this.weatherState.source = source;
				this.weatherState.sourceSlot = source.getSlot();
				if (source.hasAbility('unitedparty') && status.duration && source.m.copen) status.duration += source.m.copen;
			}
			if (status.duration) {
				this.weatherState.duration = status.duration;
			}
			if (status.durationCallback) {
				if (!source) throw new Error(`setting weather without a source`);
				this.weatherState.duration = status.durationCallback.call(this.battle, source, source, sourceEffect);
			}
			if (!this.battle.singleEvent('FieldStart', status, this.weatherState, this, source, sourceEffect)) {
				this.weather = prevWeather;
				this.weatherState = prevWeatherState;
				return false;
			}
			this.battle.eachEvent('WeatherChange', sourceEffect);
			return true;
		},
		setTerrain(status: string | Effect, source: Pokemon | 'debug' | null = null, sourceEffect: Effect | null = null) {
			console.log(status);
			status = this.battle.dex.conditions.get(status);
			if (!sourceEffect && this.battle.effect) sourceEffect = this.battle.effect;
			if (!source && this.battle.event?.target) source = this.battle.event.target;
			if (source === 'debug') source = this.battle.sides[0].active[0];
			if (!source) throw new Error(`setting terrain without a source`);

			if (this.terrain === status.id) return false;
			const prevTerrain = this.terrain;
			const prevTerrainState = this.terrainState;
			this.terrain = status.id;
			this.terrainState = this.battle.initEffectState({
				id: status.id,
				source,
				sourceSlot: source.getSlot(),
				duration: status.duration,
			});
			if (status.durationCallback) {
				this.terrainState.duration = status.durationCallback.call(this.battle, source, source, sourceEffect);
			}
			if (source.hasAbility('unitedparty') && status.duration && this.battle.effectState.copen) {
				if (!this.terrainState.duration) {
					this.terrainState.duration = this.battle.effectState.copen;
				} else {
					this.terrainState.duration += this.battle.effectState.copen;
				}
			}
			if (!this.battle.singleEvent('FieldStart', status, this.terrainState, this, source, sourceEffect)) {
				this.terrain = prevTerrain;
				this.terrainState = prevTerrainState;
				return false;
			}
			this.battle.eachEvent('TerrainChange', sourceEffect);
			return true;
		},
		addPseudoWeather(
			status: string | Condition,
			source: Pokemon | 'debug' | null = null,
			sourceEffect: Effect | null = null
		): boolean {
			console.log(status);
			if (!source && this.battle.event?.target) source = this.battle.event.target;
			if (source === 'debug') source = this.battle.sides[0].active[0];
			status = this.battle.dex.conditions.get(status);

			let state = this.pseudoWeather[status.id];
			if (state) {
				if (!(status as any).onFieldRestart) return false;
				return this.battle.singleEvent('FieldRestart', status, state, this, source, sourceEffect);
			}
			state = this.pseudoWeather[status.id] = this.battle.initEffectState({
				id: status.id,
				source,
				sourceSlot: source?.getSlot(),
				duration: status.duration,
			});
			if (status.durationCallback) {
				if (!source) throw new Error(`setting fieldcond without a source`);
				state.duration = status.durationCallback.call(this.battle, source, source, sourceEffect);
			}
			if (!this.battle.singleEvent('FieldStart', status, state, this, source, sourceEffect)) {
				delete this.pseudoWeather[status.id];
				return false;
			}
			this.battle.runEvent('PseudoWeatherChange', source, source, status);
			return true;
		},
	},
};
