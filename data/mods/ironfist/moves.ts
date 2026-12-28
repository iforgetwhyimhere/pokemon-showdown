const flingEffects: { [k: IDEntry]: { [k: string]: any } } = {
	'ironfist': {
		multihit: 2,
		type: 'Steel',
		secondary: {
			chance: 30,
			volatileStatus: 'flinch',
		},
	},
	'nervecharm': {
		priority: 1,
	},
	'bobscurse': {
		secondary: {
			chance: 30,
			status: 'psn',
		},
	},
	'shoe': {
		type: 'Fighting',
	},
	'shellierbell': {
		damageCallback(this: Battle, pokemon: Pokemon, target: Pokemon) {
			return this.clampIntRange(target.getUndynamaxedHP() / 2, 1);
		},
	},
	'liongun': {
		type: 'Steel',
	},
	'weezerberry': {
		type: 'Silly',
		secondary: {
			chance: 10,
			status: 'psn',
		},
	},
};

export const Moves: import('../../../sim/dex-moves').ModdedMoveDataTable = {
	// slate 1
	silcoonsexactmovepool: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "silcoonsexactmovepool",
		pp: 20,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(source) {
			this.actions.useMove("Tackle", source);
			this.actions.useMove("String Shot", source);
			this.actions.useMove("Poison Sting", source);
			this.actions.useMove("Bug Bite", source);
			this.actions.useMove("Iron Defense", source);
		},
		target: "self",
		type: "Bug",
		desc: "Uses Tackle, String Shot, Poison Sting, Bug Bite, and Iron Defense.",
		shortDesc: "Uses Silcoon's vanilla movepool.",
		callsMove: true,
	},
	pog: {
		accuracy: 100,
		basePower: 60,
		category: "Physical",
		name: "POG",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "G-Max Steelsurge", target);
		},
		onEffectiveness(typeMod, target, type) {
			if (target?.getTypes()[0] === type || target?.terastallized) return 1;
			else return 0;
		},
		target: "normal",
		type: "Steel",
		desc: "Always super-effective.",
		shortDesc: "Always super-effective.",
		contestType: "Beautiful",
	},
	velvetblade: {
		accuracy: 100,
		basePower: 90,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Night Slash", target);
		},
		category: "Physical",
		name: "Velvet Blade",
		pp: 10,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		onModifyMove(move, pokemon, target) {
			let newMoveName;
			let activated = false;
			for (const moveSlot of pokemon.moveSlots) {
				const temp = this.dex.moves.get(moveSlot.id);
				if (temp.category === 'Status') {
					newMoveName = temp.name;
					activated = true;
					break;
				}
			}
			if (activated) (move as any).name = newMoveName;
			else move.basePower /= 2;
		},
		target: "normal",
		type: "Dark",
		desc: "Disguises as the user's first Status move. Else halved power.",
		shortDesc: "Disguises as the user's first Status move. Else halved power.",
		contestType: "Tough",
	},
	mogoff: {
		accuracy: 100,
		basePower: 90,
		category: "Special",
		name: "Mog Off",
		desc: "50% chance to lower the target's Atk/SpA by 1.",
		shortDesc: "50% chance to lower the target's Atk/SpA by 1.",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Bulk Up", target);
		},
		onModifyMove(move, pokemon, _) {
			if (pokemon.ability === 'benevolentblessing') {
				move.secondary = undefined;
				move.onHit = function (target, source) {
					if (this.randomChance(1, 2)) this.actions.useMove('swagger', source, { target: source });
					else this.actions.useMove("selfdestruct", source, { target });
				};
			}
		},
		secondary: {
			chance: 50,
			boosts: {
				atk: -1,
				spa: -1,
			},
		},
		target: "any",
		type: "Silly",
		contestType: "Tough",
		// shortDesc: "50% chance to confuse the target.",
	},
	chocolatekiss: {
		accuracy: 100,
		basePower: 40,
		category: "Physical",
		name: "Chocolate Kiss",
		pp: 20,
		priority: 1,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Lovely Kiss", target);
		},
		secondary: {
			chance: 10,
			boosts: {
				spe: -1,
			},
		},
		target: "normal",
		type: "Fairy",
		desc: "Usually moves first. 10% chance to lower target's Speed by 1.",
		shortDesc: "Usually moves first. 10% target's Speed -1.",
		contestType: "Cool",
	},
	fishingminigame: {
		accuracy: 100,
		basePower: 90,
		category: "Physical",
		name: "Fishing Minigame",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1, contact: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Anchor Shot", target);
		},
		onHit(target, source, move) {
			if (source.isActive) target.addVolatile('trapped', source, move, 'trapper');
		},
		target: "normal",
		type: "Water",
		contestType: "Tough",
		desc: "Prevents the target from switching out.",
		shortDesc: "Prevents the target from switching out.",
	},
	stankyleg: {
		accuracy: 95,
		basePower: 60,
		category: "Physical",
		name: "Stanky Leg",
		pp: 15,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		m: { foot: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rolling Kick", target);
		},
		secondary: {
			chance: 100,
			status: 'tox',
		},
		target: "normal",
		type: "Poison",
		contestType: "Cool",
		desc: "100% chance to badly poison the target.",
		shortDesc: "100% chance to badly poison the target.",
	},
	triplerkick: {
		accuracy: 90,
		basePower: 20,
		basePowerCallback(pokemon, target, move) {
			return 20 * move.hit;
		},
		category: "Physical",
		name: "Tripler Kick",
		desc: "Hits 3 times. Each hit can miss, but power rises.",
		shortDesc: "Hits 3 times. Each hit can miss, but power rises.",
		pp: 10,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		m: { foot: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Triple Kick", target);
		},
		multihit: 3,
		multiaccuracy: true,
		target: "normal",
		type: "Fighting",
		zMove: { basePower: 120 },
		maxMove: { basePower: 140 },
	},
	gorgingmissile: {
		accuracy: 100,
		basePower: 90,
		category: "Special",
		name: "Gorging Missile",
		desc: "If user is under 50% max HP, paralyzes the opponent.",
		shortDesc: "If user is under 50% max HP, paralyzes the opponent.",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Snipe Shot", target);
		},
		onModifyMove(move, pokemon) {
			if (pokemon.hp <= pokemon.maxhp / 2) {
				move.status = 'par' as ID;
			}
		},
		target: "normal",
		type: "Electric",
		contestType: "Cool",
	},
	goombastomp: {
		accuracy: 100,
		basePower: 100,
		category: "Physical",
		name: "Goomba Stomp",
		desc: "100% chance for -1 Defense. OHKOs Goomba.",
		shortDesc: "100% chance for -1 Defense. OHKOs Goomba.",
		pp: 15,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		m: { foot: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "High Jump Kick", target);
		},
		secondary: {
			chance: 100,
			boosts: {
				def: -1,
			},
		},
		onModifyMove(move, pokemon) {
			for (const t of pokemon.foes()) {
				if (t.baseSpecies.baseSpecies === "Goomba") {
					if (t.volatiles['bigbutton']) {
						move.basePower = 0;
						move.damageCallback = function (target) {
							return this.clampIntRange(target.getUndynamaxedHP() / 3, 1);
						};
					} else {
						move.ohko = true;
						move.accuracy = true;
					}
				}
			}
		},
		target: "normal",
		type: "Normal",
		contestType: "Clever",
	},
	splash: {
		inherit: true,
		flags: { snatch: 1, metronome: 1 },
		m: { fishing: 1 },
		desc: "Feebas: remove all tokens and gain +1 all stats for each 2.",
		shortDesc: "Feebas: remove all tokens and gain +1 all stats for each 2.",
		onTryHit(target, source, move) {
			if (target.baseSpecies.baseSpecies !== 'Feebas') return this.add('-nothing');
			const targetSide = target.side;
			if (targetSide.sideConditions['fishingTokens']?.count > 0) {
				const boosts = Math.floor(targetSide.sideConditions['fishingTokens']?.count / 2);
				(target.side as any).removeFishingTokens(targetSide.sideConditions['fishingTokens']?.count);
				this.boost({ atk: boosts, def: boosts, spa: boosts, spd: boosts, spe: boosts }, target, target, move);
			} else {
				(targetSide as any).addFishingTokens(1);
			}
		},
	},
	silcoonblast: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Silcoon Blast",
		desc: "Turns the opponent into Silcoon.",
		shortDesc: "Turns the opponent into Silcoon.",
		pp: 166,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Hyper Beam", target);
		},
		onHit(_, pokemon, move) {
			for (const target of pokemon.foes()) {
				target.formeChange('Silcoon');
			}
		},
		target: "normal",
		type: "Bug",
		contestType: "Beautiful",
	},
	gofish: {
		accuracy: 100,
		basePower: 0,
		category: "Status",
		name: "Go Fish",
		desc: "Spends 1 token to switch target. Fails if target is not attacking.",
		shortDesc: "Spends 1 token to switch target. Fails if target is not attacking.",
		pp: 5,
		priority: 1,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
		m: { fishing: 1 },
		forceSwitch: true,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Boomburst", target);
		},
		onTry(source, target) {
			const action = this.queue.willMove(target);
			const move = action?.choice === 'move' ? action.move : null;
			if (
				!move ||
				(move.category === 'Status' && move.id !== 'mefirst') ||
				target.volatiles['mustrecharge'] || !(source.side as any).removeFishingTokens(1)
			) {
				return false;
			}
		},
		target: "normal",
		type: "Water",
		contestType: "Clever",
	},

	// slate 2
	thekitchensink: {
		num: -1,
		accuracy: 93.81174699,
		basePower: 76.6977492,
		basePowerCallback(pokemon, target, move) {
			let power = move.basePower;
			// avalanche
			const damagedByTarget = pokemon.attackedBy.some(
				p => p.source === target && p.damage > 0 && p.thisTurn
			);
			if (damagedByTarget) {
				power *= 2;
			}

			if (target.newlySwitched || this.queue.willMove(target)) {
				// bolt beak
				power *= 2;
			} else {
				// payback
				power *= 2;
			}

			// frustration
			power += Math.floor((pokemon.happiness * 10) / 25) || 1;

			// heavyslam
			const targetWeight = target.getWeight();
			const pokemonWeight = pokemon.getWeight();
			if (pokemonWeight >= targetWeight * 5) {
				power += 120;
			} else if (pokemonWeight >= targetWeight * 4) {
				power += 100;
			} else if (pokemonWeight >= targetWeight * 3) {
				power += 80;
			} else if (pokemonWeight >= targetWeight * 2) {
				power += 60;
			} else {
				power += 40;
			}

			// last respects
			power += 50 * pokemon.side.totalFainted;

			// low kick
			if (targetWeight >= 2000) {
				power += 120;
			} else if (targetWeight >= 1000) {
				power += 100;
			} else if (targetWeight >= 500) {
				power += 80;
			} else if (targetWeight >= 250) {
				power += 60;
			} else if (targetWeight >= 100) {
				power += 40;
			} else {
				power += 20;
			}

			// power trip
			power += 20 * pokemon.positiveBoosts();

			// punishment
			power += 20 * target.positiveBoosts();
			if (power > 200) power = 200;

			// pursuit
			if (target.beingCalledBack || target.switchFlag) {
				this.debug('Pursuit damage boost');
				power *= 2;
			}

			// rage fist
			power = Math.min(350, power + 50 * pokemon.timesAttacked);

			// reversal
			const ratio = Math.max(Math.floor(pokemon.hp * 48 / pokemon.maxhp), 1);
			if (ratio < 2) {
				power += 200;
			} else if (ratio < 5) {
				power += 150;
			} else if (ratio < 10) {
				power += 100;
			} else if (ratio < 17) {
				power += 80;
			} else if (ratio < 33) {
				power += 40;
			} else {
				power += 20;
			}

			// rollout
			if (pokemon.volatiles['defensecurl']) power *= 2;

			// smelling salts
			if (target.status === 'par') {
				power *= 2;
			}

			// stomping tantrum
			if (pokemon.moveLastTurnResult === false) {
				power *= 2;
			}

			// tera blast
			if (pokemon.terastallized === 'Stellar') {
				power += 100;
			} else power += 80;

			// triple axel
			power += 20 * move.hit;

			// trump card
			const callerMoveId = move.sourceEffect || move.id;
			const moveSlot = callerMoveId === 'instruct' ? pokemon.getMoveData(move.id) : pokemon.getMoveData(callerMoveId);
			if (!moveSlot) {
				power += 40;
			} else {
				switch (moveSlot.pp) {
				case 0:
					power += 200;
					break;
				case 1:
					power += 80;
					break;
				case 2:
					power += 60;
					break;
				case 3:
					power += 50;
					break;
				default:
					power += 40;
					break;
				}
			}

			// wakeupslap
			if (target.status === 'slp' || target.hasAbility('comatose')) {
				power *= 2;
			}

			// wring out
			const hp = target.hp;
			const maxHP = target.maxhp;
			power += Math.floor(Math.floor((120 * (100 * Math.floor(hp * 4096 / maxHP)) + 2048 - 1) / 4096) / 100) || 1;

			return power;
		},
		category: "Physical",
		name: "The Kitchen Sink",
		shortDesc: "If used successfully, the player wins.",
		pp: 13.41701681,
		priority: 0.0341176471,
		gen: 5,
		flags: {
			protect: 1, mirror: 1, bullet: 1, punch: 1, bite: 1, contact: 1, wind: 1, sound: 1,
			slicing: 1, heal: 1, defrost: 1, failencore: 1, failcopycat: 1, failinstruct: 1,
			failmimic: 1, nosleeptalk: 1, noassist: 1, noparentalbond: 1, nosketch: 1,
			reflectable: 1, charge: 1, recharge: 1, gravity: 1, distance: 1, nonsky: 1, bypasssub: 1,
		},
		breaksProtect: true,
		critRatio: 2,
		drain: [1, 2],
		ignoreAbility: true,
		ignoreEvasion: true,
		ignoreDefensive: true, // darkest lariat
		mindBlownRecoil: true,
		multihit: 10,
		multiaccuracy: true,
		overrideDefensiveStat: 'def',
		overrideOffensiveStat: 'def', // body press
		overrideOffensivePokemon: 'target', // foul play
		pseudoWeather: 'iondeluge', // plasma fists
		recoil: [33, 100],
		// selfdestruct: "always",
		stealsBoosts: true,
		tracksTarget: true,
		volatileStatus: 'partiallytrapped',
		willCrit: true,
		priorityChargeCallback(pokemon) {
			// beak blast
			pokemon.addVolatile('thekitchensink');
		},
		beforeMoveCallback(pokemon) {
			// focus punch
			if (pokemon.volatiles['thekitchensink']?.lostFocus) {
				this.add('cant', pokemon, 'The Kitchen Sink', 'The Kitchen Sink');
				return true;
			}

			// pursuit
			for (const side of this.sides) {
				if (side.hasAlly(pokemon)) continue;
				side.addSideCondition('pursuit', pokemon);
				const data = side.getSideConditionData('pursuit');
				if (!data.pokemons) {
					data.pokemons = [];
				}
				data.pokemons.push(pokemon);
			}
		},
		onAfterHit(target, source, move) {
			// knock off
			if (source.hp) {
				const item = target.takeItem();
				if (item) {
					this.add('-enditem', target, item.name, '[from] move: The Kitchen Sink', `[of] ${source}`);
				}
			}

			// mortal spin
			if (!move.hasSheerForce) {
				if (source.hp && source.removeVolatile('leechseed')) {
					this.add('-end', source, 'Leech Seed', '[from] move: The Kitchen Sink', `[of] ${source}`);
				}
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'gmaxsteelsurge'];
				for (const condition of sideConditions) {
					if (source.hp && source.side.removeSideCondition(condition)) {
						this.add('-sideend', source.side, this.effect.name, '[from] move: Mortal Spin', `[of] ${source}`);
					}
				}
				if (source.hp && source.volatiles['partiallytrapped']) {
					source.removeVolatile('partiallytrapped');
				}
			}

			// thief
			if (source.item || source.volatiles['gem']) {
				return;
			}
			const yourItem = target.takeItem(source);
			if (!yourItem) {
				return;
			}
			if (!this.singleEvent('TakeItem', yourItem, target.itemState, source, target, move, yourItem) ||
				!source.setItem(yourItem)) {
				target.item = yourItem.id; // bypass setItem so we don't break choicelock or anything
				return;
			}
			this.add('-enditem', target, yourItem, '[silent]', '[from] move: Thief', `[of] ${source}`);
			this.add('-item', source, yourItem, '[from] move: Thief', `[of] ${target}`);
		},
		onAfterMove(pokemon, target, move) {
			// mind blown
			if (move.mindBlownRecoil && !move.multihit) {
				const hpBeforeRecoil = pokemon.hp;
				this.damage(Math.round(pokemon.maxhp / 2), pokemon, pokemon, this.dex.conditions.get('Mind Blown'), true);
				if (pokemon.hp <= pokemon.maxhp / 2 && hpBeforeRecoil > pokemon.maxhp / 2) {
					this.runEvent('EmergencyExit', pokemon, pokemon);
				}
			}

			// outrage
			if (pokemon.volatiles['lockedmove']?.duration === 1) {
				pokemon.removeVolatile('lockedmove');
			}

			// sparkling aria
			if (target.status === 'brn') pokemon.cureStatus();
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			// order up
			if (pokemon.volatiles['commanded']) {
				const tatsugiri = pokemon.volatiles['commanded'].source;
				if (tatsugiri.baseSpecies.baseSpecies !== 'Tatsugiri') return; // Should never happen
				switch (tatsugiri.baseSpecies.forme) {
				case 'Droopy':
					this.boost({ def: 1 }, pokemon, pokemon);
					break;
				case 'Stretchy':
					this.boost({ spe: 1 }, pokemon, pokemon);
					break;
				default:
					this.boost({ atk: 1 }, pokemon, pokemon);
					break;
				}
			}
			this.win(pokemon.side);
		},
		onAfterSubDamage(damage, target, pokemon, move) {
			// mortal spin
			if (!move.hasSheerForce) {
				if (pokemon.hp && pokemon.removeVolatile('leechseed')) {
					this.add('-end', pokemon, 'Leech Seed', '[from] move: The Kitchen Sink', `[of] ${pokemon}`);
				}
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'gmaxsteelsurge'];
				for (const condition of sideConditions) {
					if (pokemon.hp && pokemon.side.removeSideCondition(condition)) {
						this.add('-sideend', pokemon.side, this.effect.name, '[from] move: Mortal Spin', `[of] ${pokemon}`);
					}
				}
				if (pokemon.hp && pokemon.volatiles['partiallytrapped']) {
					pokemon.removeVolatile('partiallytrapped');
				}
			}

			// shell side arm
			if (!pokemon.isAlly(target)) this.hint(move.category + " The Kitchen Sink");

			// steel roller
			this.field.clearTerrain();
		},
		onBasePower(basePower, pokemon, target) {
			// brine
			if (target.hp * 2 <= target.maxhp) {
				return this.chainModify(2);
			}

			// lashout
			if (pokemon.statsLoweredThisTurn) {
				this.debug('lashout buff');
				return this.chainModify(2);
			}

			// psyblade
			if (this.field.isTerrain('electricterrain')) {
				this.debug('psyblade electric terrain boost');
				return this.chainModify(1.5);
			}

			// retaliate
			if (pokemon.side.faintedLastTurn) {
				this.debug('Boosted for a faint last turn');
				return this.chainModify(2);
			}

			// solar beam
			const weakWeathers = ['raindance', 'primordialsea', 'sandstorm', 'hail', 'snow'];
			if (weakWeathers.includes(pokemon.effectiveWeather())) {
				this.debug('weakened by weather');
				return this.chainModify(0.5);
			}

			// venoshock
			if (target.status === 'psn' || target.status === 'tox') {
				return this.chainModify(2);
			}
		},
		onDisableMove(pokemon) {
			// belch
			if (!pokemon.ateBerry) pokemon.disableMove('thekitchensink');
		},
		onEffectiveness(typeMod, target, type, move) {
			// freezedry
			if (type === 'Water') return 1;

			// thousand arrows
			if (move.type !== 'Ground') return;
			if (!target) return; // avoid crashing when called from a chat plugin
			// ignore effectiveness if the target is Flying type and immune to Ground
			if (!target.runImmunity('Ground')) {
				if (target.hasType('Flying')) return 0;
			}
		},
		onHit(target, source, move) {
			// bug bite
			const item = target.getItem();
			if (source.hp && item.isBerry && target.takeItem(source)) {
				this.add('-enditem', target, item.name, '[from] stealeat', '[move] The Kitchen Sink', `[of] ${source}`);
				if (this.singleEvent('Eat', item, null, source, null, null)) {
					this.runEvent('EatItem', source, null, null, item);
					if (item.id === 'leppaberry') target.staleness = 'external';
				}
				if (item.onEat) source.ateBerry = true;
			}

			// pollen puff
			if (source.isAlly(target)) {
				if (!this.heal(Math.floor(target.baseMaxhp * 0.5))) {
					if (target.volatiles['healblock'] && target.hp !== target.maxhp) {
						this.attrLastMove('[still]');
						// Wrong error message, correct one not supported yet
						this.add('cant', source, 'move: Heal Block', move);
					} else {
						this.add('-immune', target);
					}
					return this.NOT_FAIL;
				}
			}

			// sappy seed
			if (target.hasType('Grass')) return null;
			target.addVolatile('leechseed', source);

			// Shell Side Arm
			if (!source.isAlly(target)) this.hint(move.category + " Shell Side Arm");

			// steel roller
			this.field.clearTerrain();
		},
		onModifyMove(move, pokemon, target) {
			// beat up
			move.allies = pokemon.side.pokemon.filter(ally => ally === pokemon || !ally.fainted && !ally.status);
			if (typeof move.multihit === 'number') move.multihit += move.allies.length;

			// bleakwind storm
			if (target && ['raindance', 'primordialsea'].includes(target.effectiveWeather())) {
				move.accuracy = true;
			}

			// magnitude
			const i = this.random(100);
			if (i < 5) {
				move.magnitude = 4;
				move.basePower += 10;
			} else if (i < 15) {
				move.magnitude = 5;
				move.basePower += 30;
			} else if (i < 35) {
				move.magnitude = 6;
				move.basePower += 50;
			} else if (i < 65) {
				move.magnitude = 7;
				move.basePower += 70;
			} else if (i < 85) {
				move.magnitude = 8;
				move.basePower += 90;
			} else if (i < 95) {
				move.magnitude = 9;
				move.basePower += 110;
			} else {
				move.magnitude = 10;
				move.basePower += 150;
			}

			// photon geyser
			if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) move.category = 'Physical';

			// present
			const rand = this.random(10);
			if (rand < 2) {
				move.heal = [1, 4];
				move.infiltrates = true;
			} else if (rand < 6) {
				move.basePower += 40;
			} else if (rand < 9) {
				move.basePower += 80;
			} else {
				move.basePower += 120;
			}

			// pursuit
			if (target?.beingCalledBack || target?.switchFlag) move.accuracy = true;

			// secret power
			if (this.field.isTerrain('')) return;
			move.secondaries = [];
			if (this.field.isTerrain('electricterrain')) {
				move.secondaries.push({
					chance: 30,
					status: 'par',
				});
			} else if (this.field.isTerrain('grassyterrain')) {
				move.secondaries.push({
					chance: 30,
					status: 'slp',
				});
			} else if (this.field.isTerrain('mistyterrain')) {
				move.secondaries.push({
					chance: 30,
					boosts: {
						spa: -1,
					},
				});
			} else if (this.field.isTerrain('psychicterrain')) {
				move.secondaries.push({
					chance: 30,
					boosts: {
						spe: -1,
					},
				});
			}

			// shell side arm
			if (!target) return;
			const atk = pokemon.getStat('atk', false, true);
			const spa = pokemon.getStat('spa', false, true);
			const def = target.getStat('def', false, true);
			const spd = target.getStat('spd', false, true);
			const physical = Math.floor(Math.floor(Math.floor(Math.floor(2 * pokemon.level / 5 + 2) * 90 * atk) / def) / 50);
			const special = Math.floor(Math.floor(Math.floor(Math.floor(2 * pokemon.level / 5 + 2) * 90 * spa) / spd) / 50);
			if (physical > special || (physical === special && this.random(2) === 0)) {
				move.category = 'Physical';
				move.flags.contact = 1;
			}

			// tera blast
			if (pokemon.terastallized && pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) {
				move.category = 'Physical';
			}
			if (pokemon.terastallized === 'Stellar') {
				move.self = { boosts: { atk: -1, spa: -1 } };
			}

			// terrain pulse
			if (this.field.terrain && pokemon.isGrounded()) {
				move.basePower *= 2;
				this.debug('BP doubled in Terrain');
			}

			// weather ball
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.basePower *= 2;
				break;
			case 'raindance':
			case 'primordialsea':
				move.basePower *= 2;
				break;
			case 'sandstorm':
				move.basePower *= 2;
				break;
			case 'hail':
			case 'snow':
				move.basePower *= 2;
				break;
			}
		},
		onModifyType(move, pokemon) {
			// multi attack
			if (pokemon.ignoringItem()) return;
			move.type = this.runEvent('Memory', pokemon, null, move, 'Normal');

			// revelation dance
			let type = pokemon.getTypes()[0];
			if (type === "Bird") type = "???";
			if (type === "Stellar") type = pokemon.getTypes(false, true)[0];
			move.type = type;

			// techno blast
			if (pokemon.ignoringItem()) return;
			move.type = this.runEvent('Drive', pokemon, null, move, 'Normal');

			// tera blast
			if (pokemon.terastallized) {
				move.type = pokemon.teraType;
			}

			// terrain pulse
			if (!pokemon.isGrounded()) return;
			switch (this.field.terrain) {
			case 'electricterrain':
				move.type = 'Electric';
				break;
			case 'grassyterrain':
				move.type = 'Grass';
				break;
			case 'mistyterrain':
				move.type = 'Fairy';
				break;
			case 'psychicterrain':
				move.type = 'Psychic';
				break;
			}

			// weather ball
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.type = 'Fire';
				break;
			case 'raindance':
			case 'primordialsea':
				move.type = 'Water';
				break;
			case 'sandstorm':
				move.type = 'Rock';
				break;
			case 'hail':
			case 'snow':
				move.type = 'Ice';
				break;
			}
		},
		onMoveFail(target, source, move) {
			this.damage(source.baseMaxhp / 2, source, source, this.dex.conditions.get('The Kitchen Sink'));
		},
		onPrepareHit(target, source, move) {
			if (source.terastallized) {
				this.attrLastMove('[anim] Tera Blast ' + source.teraType);
			}
		},
		onTry(source, target) {
			// sucker punch
			const action = this.queue.willMove(target);
			const move = action?.choice === 'move' ? action.move : null;
			if (!move || (move.category === 'Status' && move.id !== 'mefirst') || target.volatiles['mustrecharge']) {
				return false;
			}

			// fake out
			if (source.activeMoveActions > 1) {
				this.hint("The Kitchen Sink only works on your first turn out.");
				// return false;
			}

			// echoed voice
			this.field.addPseudoWeather('echoedvoice');

			return !!source.volatiles['stockpile'] && // spit up
				!!target.item && // poltergeist
				!target.fainted && // sky drop
				!this.field.isTerrain('') // steel roller
			// && (source.status === 'slp' || source.hasAbility('comatose'))
			; // snore
		},
		onTryHit(target, pokemon, move) {
			// brick break
			pokemon.side.removeSideCondition('reflect');
			pokemon.side.removeSideCondition('lightscreen');
			pokemon.side.removeSideCondition('auroraveil');

			// pollen puff
			if (pokemon.isAlly(target)) {
				move.basePower = 0;
				move.infiltrates = true;
			}

			// poltergeist
			this.add('-activate', target, 'move: The Kitchen Sink', this.dex.items.get(target.item).name);

			// pursuit
			target.side.removeSideCondition('pursuit');

			// uproar
			const activeTeam = target.side.activeTeam();
			const foeActiveTeam = target.side.foe.activeTeam();
			for (const [i, allyActive] of activeTeam.entries()) {
				if (allyActive?.status === 'slp') allyActive.cureStatus();
				const foeActive = foeActiveTeam[i];
				if (foeActive?.status === 'slp') foeActive.cureStatus();
			}
		},
		onTryMove(source, target, move) {
			// pollen puff
			if (source.isAlly(target) && source.volatiles['healblock']) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Heal Block', move);
				return false;
			}
		},
		onTryImmunity(target, source) {
			return target.hasType(source.getTypes());
		},
		onUseMoveMessage(pokemon, target, move) {
			this.add('-activate', pokemon, 'move: Magnitude', move.magnitude);
		},
		condition: {
			duration: 1,
			onStart(pokemon) {
				this.add('-singleturn', pokemon, 'move: The Kitchen Sink');
			},
			onHit(target, source, move) {
				if (this.checkMoveMakesContact(move, source, target)) {
					source.trySetStatus('brn', target);
				}
				if (move.category !== 'Status') {
					this.effectState.lostFocus = true;
				}
			},
			onTryAddVolatile(status, pokemon) {
				if (status.id === 'flinch') return null;
			},
		},
		self: {
			volatileStatus: 'mustrecharge',

			// baddy bad
			sideCondition: 'reflect',

			boosts: {
				atk: -1,
				def: -1,
				spa: -2,
				spd: -1,
				spe: -2,
			},

			// sparkly swirl
			onHit(pokemon, source, move) {
				this.add('-activate', source, 'move: Aromatherapy');
				for (const ally of source.side.pokemon) {
					if (ally !== source && (ally.volatiles['substitute'] && !move.infiltrates)) {
						continue;
					}
					ally.cureStatus();
				}
			},
		},
		target: "allAdjacent",
		type: "???",
	},
	cuddie: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "cuddIe",
		desc: "the pokemon have. a nice cuddle :)",
		shortDesc: "the pokemon have. a nice cuddle :)",
		pp: 625000,
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Tickle", target);
		},
		onTryHit(target, source) {
			this.add('-message', `${source.name} cuddled ${target.name}...`);
		},
		target: "normal",
		type: "Friend",
		contestType: "Cute",
	},
	feebasproshops: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Feebas Pro Shops",
		desc: "50%: 85 BP Special, hits Ghost; 50%: +2 tokens.",
		shortDesc: "50%: 85 BP Special, hits Ghost; 50%: +2 tokens.",
		pp: 5,
		priority: 0,
		flags: {},
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Pay Day", target);
		},
		onModifyMove(move, pokemon, target) {
			if (this.randomChance(1, 2)) {
				move.basePower = 85;
				move.category = "Special";
				if (!move.ignoreImmunity) move.ignoreImmunity = {};
				if (move.ignoreImmunity !== true) {
					move.ignoreImmunity['Fighting'] = true;
				}
			} else {
				move.basePower = 0;
				move.category = "Status";
			}
		},
		onHit(target, source, move) {
			if (move.basePower === 0) (source.side as any).addFishingTokens(2);
		},
		target: "normal",
		type: "Fighting",
		contestType: "Clever",
	},
	bigbash: {
		accuracy: 100,
		basePower: 68,
		category: "Physical",
		name: "Big Bash",
		desc: "Guaranteed crit if either Pokemon used Big Button.",
		shortDesc: "Guaranteed crit if either Pokemon used Big Button.",
		pp: 20,
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Pulverizing Pancake", target);
		},
		onModifyMove(move, pokemon, target) {
			if (pokemon.volatiles['bigbutton'] || target?.volatiles['bigbutton']) move.willCrit = true;
		},
		target: "normal",
		type: "Normal",
		contestType: "Clever",
	},
	diamondhatchet: {
		accuracy: 100,
		basePower: 80,
		basePowerCallback(pokemon, target, move) {
			if (pokemon.volatiles['bigbutton']) return 120;
			return 80;
		},
		category: "Physical",
		name: "Diamond Hatchet",
		desc: "20% chance to make the target flinch. Big: 120 BP.",
		shortDesc: "20% chance to make the target flinch. Big: 120 BP.",
		pp: 10,
		priority: 0,
		flags: { slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Mighty Cleave", target);
		},
		secondary: {
			chance: 20,
			volatileStatus: 'flinch',
		},
		target: "normal",
		type: "Fighting",
	},
	rainbowfeather: {
		accuracy: 100,
		basePower: 100,
		category: "Physical",
		name: "Rainbow Feather",
		desc: "User switches out. Target uses Conversion 2.",
		shortDesc: "User switches out. Target uses Conversion 2.",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Esper Wing", target);
		},
		selfSwitch: true,
		onHit(target, source, move) {
			this.actions.useMove("Conversion 2", target);
		},
		target: "normal",
		type: "Flying",
	},
	heartdrain: {
		accuracy: 100,
		basePower: 80,
		category: "Special",
		name: "Heart Drain",
		desc: "User recovers 50% of the damage dealt.",
		shortDesc: "User recovers 50% of the damage dealt.",
		pp: 15,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, heal: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Giga Drain", target);
		},
		drain: [1, 2],
		target: "normal",
		type: "Psychic",
	},
	vineboom: {
		accuracy: 100,
		basePower: 100,
		category: "Physical",
		name: "Vine Boom",
		desc: "20% par; 30% flinch; 5% frz; 10% slp; 1% ingrain.",
		shortDesc: "20% par; 30% flinch; 5% frz; 10% slp; 1% ingrain.",
		pp: 40,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Ivy Cudgel", target);
		},
		secondaries: [
			{
				chance: 20,
				status: 'par',
			}, {
				chance: 30,
				volatileStatus: 'flinch',
			}, {
				chance: 5,
				status: 'frz',
			}, {
				chance: 10,
				status: 'slp',
			}, {
				chance: 1,
				volatileStatus: 'ingrain',
			},
		],
		target: "normal",
		type: "Silly",
	},
	awesomeearthquake: {
		name: "awesome Earthquake",
		type: "Silly",
		category: "Physical",
		basePower: 110,
		accuracy: 100,
		pp: 10,
		desc: "No additional effect.",
		shortDesc: "No additional effect.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Earthquake", target);
		},
		target: "normal",
	},
	wingedblade: {
		name: "Winged Blade",
		type: "Flying",
		category: "Physical",
		basePower: 90,
		accuracy: 100,
		pp: 15,
		desc: "High critical hit ratio.",
		shortDesc: "High critical hit ratio.",
		priority: 0,
		flags: { slicing: 1, protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Air Cutter", target);
		},
		target: "normal",
	},

	// slate 3
	fishanddip: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fish and Dip",
		desc: "Sets 1 Fishing Token on the user's side. User switches out.",
		shortDesc: "+1 Fishing Token. User switches out.",
		pp: 10,
		priority: 0,
		flags: { metronome: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Life Dew", pokemon);
		},
		onHit(target, source, move) {
			(source.side as any).addFishingTokens(1);
		},
		selfSwitch: true,
		target: "self",
		type: "Water",
	},
	ohmygoooodwaaaaaaaaaanisfokifnouh: {
		name: "OH MY GOOOOD WAAAAAAAAAANISFOKIFNOUH",
		type: "Normal",
		category: "Physical",
		basePower: 300,
		accuracy: 100,
		pp: 1,
		noPPBoosts: true,
		desc: "User faints. Removes user's side's entry hazards.",
		shortDesc: "User faints. Removes user's side's entry hazards.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Spin Out", target);
		},
		onHit(target, source, move) {
			if (!move.hasSheerForce) {
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'gmaxsteelsurge', 'fertilesoil'];
				for (const condition of sideConditions) {
					if (source.side.removeSideCondition(condition)) {
						this.add('-sideend', source.side, this.effect.name,
							'[from] move: OH MY GOOOOD WAAAAAAAAAANISFOKIFNOUH', `[of] ${source}`);
					}
				}
			}
		},
		selfdestruct: "always",
		target: "normal",
	},
	frigidterrain: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Frigid Terrain",
		desc: "5 turns. Grounded: +Ice power, -non-Ice SE power.",
		shortDesc: "5 turns. Grounded: +Ice power, -non-Ice SE power.",
		pp: 10,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'frigidterrain',
		condition: {
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) {
					return 8;
				}
				return 5;
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') {
					this.add('-fieldstart', 'move: Frigid Terrain', '[from] ability: ' + effect.name, `[of] ${source}`);
				} else {
					this.add('-fieldstart', 'move: Frigid Terrain');
				}
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (attacker.isGrounded() && !attacker.isSemiInvulnerable()) {
					if (move.type === 'Ice') return this.chainModify(1.3);
				}
			},
			onSourceModifyDamage(damage, source, target, move) {
				if (target.isGrounded() && move.type !== 'Ice' && target.getMoveHitData(move).typeMod > 0) {
					this.debug('Filter neutralize');
					return this.chainModify(0.75);
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() {
				this.add('-fieldend', 'move: Frigid Terrain');
			},
		},
		target: "all",
		type: "Water",
	},
	getemboys: {
		name: "Get Em', Boys",
		type: "Normal",
		category: "Physical",
		basePower: 100,
		basePowerCallback(pokemon, target, move) {
			const allies = pokemon.side.pokemon.filter(ally => ally !== pokemon && !ally.fainted && ally.m.diamondHand);
			return 100 + 10 * allies.length;
		},
		accuracy: 100,
		pp: 10,
		desc: "+10 BP per other unfainted allied Diamond Hand.",
		shortDesc: "+10 BP per other unfainted allied Diamond Hand.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Close Combat", target);
		},
		target: "normal",
	},
	sniftgear: {
		name: "Snift Gear",
		type: "Steel",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "User +2 Atk; can hit Ghost-types, ignores evasiveness, takes 2x from Poison.",
		shortDesc: "User +2 Atk; can hit Ghost-types, ignores evasiveness, takes 2x from Poison.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Odor Sleuth", target);
		},
		boosts: {
			atk: 2,
		},
		volatileStatus: "sniftgear",
		condition: {
			onStart(pokemon) {
				this.add('-message', `${pokemon.name} took a big sniff!`);
				this.add('-start', pokemon, 'Snift Gear', '[silent]');
			},
			onModifyMovePriority: -5,
			onModifyMove(move) {
				if (!move.ignoreImmunity) move.ignoreImmunity = {};
				if (move.ignoreImmunity !== true) {
					move.ignoreImmunity['Fighting'] = true;
					move.ignoreImmunity['Normal'] = true;
				}
			},
			onAnyModifyBoost(boosts, pokemon) {
				const unawareUser = this.effectState.target;
				if (unawareUser === pokemon) return;
				if (unawareUser === this.activePokemon && pokemon === this.activeTarget) {
					boosts['evasion'] = 0;
				}
			},
			onSourceModifyDamage(damage, source, target, move) {
				if (move.type === 'Poison') return this.chainModify(2);
			},
		},
		target: "self",
	},
	springtidestorm: {
		inherit: true,
		basePower: 120,
		flags: { protect: 1, mirror: 1, wind: 1, metronome: 1 },
		m: { disaster: 1 },
		desc: "30% chance to lower the foe(s) Attack by 1. Rain: can't miss.",
		shortDesc: "30% chance to lower the foe(s) Attack by 1. Rain: can't miss.",
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'raindance':
			case 'primordialsea':
				move.accuracy = true;
				break;
			}
		},
	},
	anchorshot: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		m: { fishing: 1 },
	},
	arrowsoflight: {
		name: "Arrows of Light",
		type: "Fighting",
		category: "Physical",
		basePower: 185,
		accuracy: true,
		pp: 1,
		desc: "User gains the Laser Focus effect.",
		shortDesc: "User gains the Laser Focus effect.",
		priority: 0,
		flags: {},
		isZ: "zeldaniumz",
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Sinister Arrow Raid", target);
		},
		self: {
			onHit(source) {
				source.addVolatile('laserfocus');
			},
		},
		target: "normal",
	},
	supermushroom: {
		name: "Super Mushroom",
		type: "Grass",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "Heals 1/3 max HP, Endure. Cannot be selected twice in a row.",
		shortDesc: "Heals 1/3 max HP, Endure. Cannot be selected twice in a row.",
		priority: 3,
		flags: { snatch: 1, metronome: 1, cantusetwice: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Synthesis", pokemon);
		},
		heal: [1, 3],
		volatileStatus: 'endure',
		target: "self",
	},
	fishprocessing: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fish Processing",
		desc: "+1 Fishing Token; +1 Fishing Token at end of turn.",
		shortDesc: "+1 Fishing Token; +1 Fishing Token at end of turn.",
		pp: 10,
		priority: 0,
		flags: { metronome: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Shift Gear", pokemon);
		},
		onHit(target, source, move) {
			(source.side as any).addFishingTokens(1);
		},
		volatileStatus: "fishprocessing",
		condition: {
			onResidual(pokemon) {
				(pokemon.side as any).addFishingTokens(1);
			},
		},
		target: "self",
		type: "Steel",
	},
	fisheater: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fish Eater",
		desc: "-50% foe's fishing tokens; 1/16 heal, +1 stockpile each.",
		shortDesc: "-50% foe's fishing tokens; 1/16 heal, +1 stockpile each.",
		pp: 10,
		priority: 0,
		flags: { metronome: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Life Dew", pokemon);
		},
		onTry(source, target) {
			return (target.side.sideConditions['fishingTokens']?.count && target.side.sideConditions['fishingTokens']?.count > 0);
		},
		onHit(target, source, move) {
			if (
				!target.side.sideConditions['fishingTokens']?.count ||
				target.side.sideConditions['fishingTokens']?.count <= 0 ||
				source.volatiles['stockpile3']
			) return false;
			const tokens = Math.ceil(target.side.sideConditions['fishingTokens']?.count / 2);
			const success = (target.side as any).removeFishingTokens(tokens);
			if (success) {
				for (let i = 0; i < Math.min(3, tokens); i++) {
					source.addVolatile('stockpile');
				}
				this.heal(Math.ceil(source.maxhp * tokens / 16), source);
			}
			return success;
		},
		target: "normal",
		type: "Normal",
	},
	fishingterrain: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fishing Terrain",
		desc: "5 turns. Grounded: +Fishing power, Fishing tokens +1 on fishing move.",
		shortDesc: "5 turns. Grounded: +Fishing power, Fishing tokens +1 on fishing move.",
		pp: 10,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'fishingterrain',
		condition: {
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) {
					return 8;
				}
				return 5;
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				let mod = 1;
				if (attacker.isGrounded() && !attacker.isSemiInvulnerable()) {
					if (move.m?.fishing) mod *= 1.3;
				}
				return this.chainModify(mod);
			},
			onAfterMove(target, source, move) {
				if (move.m?.fishing) (target.side as any).addFishingTokens(1);
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') {
					this.add('-fieldstart', 'move: Fishing Terrain', '[from] ability: ' + effect.name, `[of] ${source}`);
				} else {
					this.add('-fieldstart', 'move: Fishing Terrain');
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() {
				this.add('-fieldend', 'move: Fishing Terrain');
			},
		},
		target: "all",
		type: "Water",
	},
	evilscaryuturn: {
		name: "EVIL SCARY U-Turn",
		type: "Dark",
		category: "Physical",
		basePower: 70,
		accuracy: 100,
		pp: 20,
		desc: "User switches out after damaging the target.",
		shortDesc: "User switches out after damaging the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Scary Face", target);
			this.add('-anim', pokemon, "Shadow Sneak", target);
		},
		selfSwitch: true,
		target: "normal",
	},
	looksmaxxknuckle: {
		name: "Looksmaxx Knuckle",
		type: "Fairy",
		category: "Physical",
		basePower: 70,
		accuracy: 100,
		pp: 10,
		desc: "Raises the user's Attack by 1.",
		shortDesc: "Raises the user's Attack by 1.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Max Knuckle", target);
		},
		self: {
			boosts: {
				atk: 1,
			},
		},
		target: "normal",
	},
	lemonacid: {
		accuracy: 100,
		basePower: 80,
		category: "Special",
		name: "Lemon Acid",
		desc: "100% chance to lower the target’s Sp. Def by 1.",
		shortDesc: "100% chance to lower the target’s Sp. Def by 1.",
		pp: 15,
		priority: 0,
		flags: { protect: 1, mirror: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Acid Spray", target);
		},
		secondary: {
			chance: 100,
			boosts: {
				spd: -1,
			},
		},
		target: "normal",
		type: "Lemon",
	},
	campfire: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Campfire",
		desc: "Consumes 1 Fishing Token to heal 50% max HP.",
		shortDesc: "Consumes 1 Fishing Token to heal 50% max HP.",
		pp: 5,
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Ember", pokemon);
		},
		onTry(source) {
			return (source.side.sideConditions['fishingTokens']?.count &&
				source.side.sideConditions['fishingTokens']?.count > 0);
		},
		onHit(target, source, move) {
			const success = (source.side as any).removeFishingTokens(1);
			if (success) {
				this.heal(Math.ceil(source.maxhp / 2), source);
				if (!['', 'slp', 'frz'].includes(source.status)) source.cureStatus();
			}
			return success;
		},
		target: "self",
		type: "Fire",
	},
	sizedifference: {
		name: "Size Difference",
		type: "Ice",
		category: "Physical",
		basePower: 100,
		basePowerCallback(pokemon, target, move) {
			if (target.newlySwitched || this.queue.willMove(target)) {
				this.debug('Payback NOT boosted');
				return move.basePower;
			}
			const targetMove = target.lastMove;
			if (targetMove?.name.length && targetMove?.name.length < 15) return move.basePower * 2;
			return move.basePower;
		},
		accuracy: 100,
		pp: 5,
		desc: "Move against user has shorter name: 2x power.",
		shortDesc: "Move against user has shorter name: 2x power.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Ice Hammer", target);
		},
		target: "normal",
	},
	genderaffirmingcare: {
		name: "Gender Affirming Care",
		type: "Silly",
		category: "Status",
		basePower: 0,
		accuracy: 100,
		pp: 10,
		desc: "Changes the target's gender.",
		shortDesc: "Changes the target's gender.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Endeavor", target);
		},
		onTryImmunity(pokemon, source) {
			return (pokemon.gender !== 'N');
		},
		onHit(target) {
			if (!target.m.trans) {
				(target as any).gender = (target.gender === 'F') ? 'M' : 'F';
				target.m.trans = true;
				this.add('-message', `${target.name} is now ${(target.gender === 'M') ? 'male' : 'female'}!`);
			} else {
				this.boost({ def: 1, spd: 1 }, target, target);
			}
		},
		target: "normal",
	},
	liondeluge: {
		name: "Lion Deluge",
		type: "Electric",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 40,
		desc: "For 5 turns, sound moves turn the user into a Lion.",
		shortDesc: "For 5 turns, sound moves turn the user into a Lion.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Ion Deluge", target);
		},
		pseudoWeather: 'liondeluge',
		condition: {
			duration: 5,
			durationCallback(target, source, effect) {
				if (source?.hasItem('liongun')) {
					return 10;
				}
				return 5;
			},
			onFieldStart(target, source, sourceEffect) {
				this.add('-fieldactivate', 'move: Lion Deluge');
				this.hint(`Certain sound moves cause the user to become a lion Pokemon depending on the move's type.`);
			},
			onBeforeMove(pokemon, target, move) {
				if (!move.flags['sound']) return;
				if (move.type === 'Normal') pokemon.formeChange('Pyroar');
				if (move.type === 'Electric') pokemon.formeChange('Luxray');
				if (move.type === 'Fire') pokemon.formeChange('Entei');
				if (move.type === 'Dragon') pokemon.formeChange('Gouging Fire');
				if (move.type === 'Steel') pokemon.formeChange('Solgaleo');
				if (move.type === 'Psychic') pokemon.formeChange('Necrozma-Dusk-Mane');
			},
			onFieldEnd() {
				this.add('-fieldend', 'move: Lion Deluge');
			},
		},
		target: "normal",
	},

	// slate 4
	holdhands: {
		inherit: true,
		onTryHit(target, source) {
			this.add('-message', `${source.name} held hands with ${target.name}!`);
		},
	},
	spacelaser: {
		accuracy: 100,
		basePower: 140,
		category: "Special",
		name: "Space Laser",
		desc: "Hits two turns after being used.",
		shortDesc: "Hits two turns after being used.",
		pp: 5,
		priority: 0,
		flags: { metronome: 1, futuremove: 1 },
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: 'spacelaser',
				source,
				moveData: {
					id: 'spacelaser',
					name: "Space Laser",
					accuracy: 100,
					basePower: 140,
					category: "Special",
					priority: 0,
					flags: { metronome: 1, futuremove: 1 },
					effectType: 'Move',
					type: 'Fire',
				},
			});
			this.add('-start', source, 'Space Laser');
			return this.NOT_FAIL;
		},
		target: "normal",
		type: "Fire",
		contestType: "Beautiful",
	},
	juicewave: {
		name: "Juice Wave",
		type: "Lemon",
		category: "Special",
		basePower: 80,
		accuracy: 100,
		pp: 10,
		desc: "User recovers 50% of the damage dealt.",
		shortDesc: "User recovers 50% of the damage dealt.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, heal: 1 },
		drain: [1, 2],
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Sludge Wave", target);
		},
		target: "normal",
	},
	zestycutter: {
		name: "Zesty Cutter",
		type: "Lemon",
		category: "Physical",
		basePower: 80,
		accuracy: 100,
		pp: 10,
		desc: "+1 priority if the target has a lowered stat.",
		shortDesc: "+1 priority if the target has a lowered stat.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Psycho Cut", target);
		},
		onModifyPriority(priority, source) {
			for (const target of source.foes()) {
				if (target) {
					let i: BoostID;
					for (i in target.boosts) {
						if (target.boosts[i] < 0) {
							return priority + 1;
						}
					}
				}
			}
		},
		target: "normal",
	},
	blindingsquirter: {
		name: "Blinding Squirter",
		type: "Lemon",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "Target's 100% accurate moves have 50% accuracy.",
		shortDesc: "Target's 100% accurate moves have 50% accuracy.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Acid Spray", target);
		},
		volatileStatus: "blindingsquirter",
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'Blinding Squirter', '[silent]');
				this.add('message', `${pokemon.name} was blinded!`);
			},
			onSourceAccuracy(accuracy, target, source, move) {
				if (move?.accuracy === 100) return 50;
			},
		},
		target: "normal",
	},
	throwemamug: {
		name: "Throw Em' A Mug",
		type: "Lemon",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "User switches out. Incoming Diamond Hand: 30% heal.",
		shortDesc: "User switches. Incoming Diamond Hand: 30% heal.",
		priority: -2,
		flags: { metronome: 1 },
		onTry(source) {
			return !!this.canSwitch(source.side);
		},
		selfSwitch: true,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Teleport", target);
		},
		sideCondition: 'throwemamug',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Throw Em A Mug', '[silent]');
			},
			onEntryHazard(pokemon) {
				if (pokemon.baseSpecies.m.diamondHand) this.heal(pokemon.maxhp * 0.3);
				pokemon.side.removeSideCondition('throwemamug');
				this.add('-sideend', pokemon.side, 'move: Throw Em A Mug', `[of] ${pokemon}`, '[silent]');
			},
		},
		target: "self",
	},
	mewing: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Mewing",
		desc: "Protects from damaging attacks. Contact: gain Silly.",
		shortDesc: "Protects from damaging attacks. Contact: gain Silly.",
		pp: 10,
		priority: 4,
		flags: { noassist: 1, failcopycat: 1, failinstruct: 1 },
		stallingMove: true,
		volatileStatus: 'mewing',
		onPrepareHit(pokemon) {
			return !!this.queue.willAct() && this.runEvent('StallMove', pokemon);
		},
		onHit(pokemon) {
			pokemon.addVolatile('stall');
		},
		condition: {
			duration: 1,
			onStart(target) {
				this.add('-singleturn', target, 'Protect');
			},
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect'] || move.category === 'Status') {
					if (['gmaxoneblow', 'gmaxrapidflow'].includes(move.id)) return;
					if (move.isZ || move.isMax) target.getMoveHitData(move).bypassProtect = true;
					return;
				}
				if (move.smartTarget) {
					move.smartTarget = false;
				} else {
					this.add('-activate', target, 'move: Protect');
				}
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) {
					// Outrage counter is reset
					if (source.volatiles['lockedmove'].duration === 2) {
						delete source.volatiles['lockedmove'];
					}
				}
				if (this.checkMoveMakesContact(move, source, target)) {
					if (
						!source.hasType('Silly') &&
						source.addType('Silly')
					) {
						this.add('-start', source, 'typeadd', 'Silly', '[from] move: Mewing');
					}
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) {
				if (move.isZOrMaxPowered && this.checkMoveMakesContact(move, source, target)) {
					if (
						!source.hasType('Silly') &&
						source.addType('Silly')
					) {
						this.add('-start', source, 'typeadd', 'Silly', '[from] move: Mewing');
					}
				}
			},
		},
		target: "self",
		type: "Silly",
	},
	freakout: {
		name: "Freak Out",
		type: "Silly",
		category: "Physical",
		basePower: 85,
		accuracy: 100,
		pp: 10,
		desc: "50% chance to lower target's Def by 1 stage, 100% if target healed.​",
		shortDesc: "50% chance for -1 Def, 100% if target healed.​​",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			// this.add('-anim', pokemon, "", target);
		},
		onModifyMove(move, pokemon, target) {
			if (target?.volatiles['healed'] && move.secondary) {
				move.secondary.chance = 100;
			}
		},
		secondary: {
			chance: 50,
			boosts: {
				def: -1,
			},
		},
		target: "normal",
	},
	corrosivegus: {
		name: "Corrosive Gus",
		type: "Normal",
		category: "Status",
		basePower: 0,
		accuracy: 100,
		pp: 10,
		desc: "Target has a random stat lowered by 1 each turn.",
		shortDesc: "Target has a random stat lowered by 1 each turn.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Corrosive Gas", target);
		},
		volatileStatus: "corrosivegus",
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'Corrosive Gus');
			},
			onResidualOrder: 28,
			onResidualSubOrder: 2,
			onResidual(pokemon) {
				let stats: BoostID[] = [];
				const boost: SparseBoostsTable = {};
				stats = [];
				let statMinus: BoostID;
				for (statMinus in pokemon.boosts) {
					if (statMinus === 'accuracy' || statMinus === 'evasion') continue;
					if (pokemon.boosts[statMinus] > -6) {
						stats.push(statMinus);
					}
				}
				const randomStat: BoostID | undefined = stats.length ? this.sample(stats) : undefined;
				if (randomStat) boost[randomStat] = -1;

				this.boost(boost, pokemon, pokemon);
			},
		},
		target: "normal",
	},
	incinerate: {
		accuracy: 100,
		basePower: 65,
		category: "Special",
		name: "Incinerate",
		desc: "1.5x damage if foe holds an item. Removes item.",
		shortDesc: "1.5x damage if foe holds an item. Removes item.",
		pp: 20,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onBasePower(basePower, source, target, move) {
			const item = target.getItem();
			if (!this.singleEvent('TakeItem', item, target.itemState, target, target, move, item)) return;
			if (item.id) {
				return this.chainModify(1.5);
			}
		},
		onAfterHit(target, source) {
			if (source.hp) {
				const item = target.item;
				const nonBurn = [
					'Never-Melt Ice', 'Charcoal', 'Magmarizer', 'Dragon Fang', 'Dragon Scale', 'Damp Rock',
					'Smooth Rock', 'Heat Rock', 'Insect Plate', 'Dread Plate', 'Draco Plate', 'Zap Plate',
					'Flame Plate', 'Fist Plate', 'Sky Plate', 'Pixie Plate', 'Spooky Plate', 'Meadow Plate',
					'Earth Plate', 'Icicle Plate', 'Toxic Plate', 'Stone Plate', 'Iron Plate', 'Splash Plate',
					'Light Ball', 'Metal Powder', 'Quick Powder', 'Deep Sea Scale', 'Deep Sea Tooth',
					'Thick Club', 'Protective Pads',
				];
				if (!nonBurn.includes(target.item)) target.takeItem();
				if (item) {
					this.add('-enditem', target, item, '[from] move: Incinerate', `[of] ${source}`);
				}
			}
		},
		target: "normal",
		type: "Fire",
		contestType: "Clever",
	},
	pissongrave: {
		name: "Piss on Grave",
		type: "Lemon",
		category: "Special",
		basePower: 95,
		accuracy: 100,
		pp: 10,
		desc: "OHKOs Margaret Thatcher.",
		shortDesc: "OHKOs Margaret Thatcher.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Steam Eruption", target);
		},
		onModifyMove(move, pokemon) {
			for (const target of pokemon.foes()) {
				if (target.baseSpecies.baseSpecies === "Margaret Thatcher") {
					move.ohko = true;
					move.accuracy = true;
				}
			}
		},
		target: "normal",
	},
	formofthestrawberryelephant: {
		name: "Form of the strawberry elephant",
		type: "Silly",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 5,
		desc: "Raises Atk/SpA/Spe/acc by 1. User loses 1/8 HP.",
		shortDesc: "Raises the user's Attack, Sp. Attack, Speed, accuracy by 1, but user takes 1/8 HP in damage.",
		priority: 0,
		flags: { snatch: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Bulk Up", target);
		},
		onTry(source) {
			if (source.hp <= (source.maxhp / 8) || source.maxhp === 1) return false;
		},
		onTryHit(pokemon, target, move) {
			if (!this.boost(move.boosts!)) return null;
			delete move.boosts;
		},
		onHit(pokemon) {
			this.directDamage(pokemon.maxhp / 8);
		},
		boosts: {
			atk: 1,
			spa: 1,
			spe: 1,
			accuracy: 1,
		},
		target: "self",
	},
	/* thief: {
		inherit: true,
		desc: "Steels the target's item.",
		shortDesc: "Steels the target's item.",
		onAfterHit(target, source) {
			const item = target.takeItem();
			if (!item) return;
			const ironball = this.dex.items.get('Iron Ball');
			this.add('-enditem', target, item.name, '[from] move: Thief', '[of] ' + source, "[silent]");
			this.add('-item', target, ironball, '[from] move: Thief', '[of] ' + target, "[silent]");
			target.setItem(ironball);
			this.add("-message", `${source.name} steeled ${target.name}'s ${item}!`);
		}
	}, */
	swiftsquirt: {
		name: "Swift Squirt",
		type: "Lemon",
		category: "Special",
		basePower: 40,
		accuracy: 100,
		pp: 10,
		desc: "Usually moves first. High critical hit ratio.",
		shortDesc: "Usually moves first. High critical hit ratio.",
		priority: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		critRatio: 2,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Water Shuriken", target);
		},
		target: "normal",
	},
	courtchange: {
		inherit: true,
		desc: "Switches the Fishing Tokens, side conditions, and hazards of the user and target.",
		onHitField(target, source) {
			const sideConditions = [
				'mist', 'lightscreen', 'reflect', 'spikes', 'safeguard', 'tailwind', 'toxicspikes',
				'stealthrock', 'waterpledge', 'firepledge', 'grasspledge', 'stickyweb', 'auroraveil',
				'gmaxsteelsurge', 'gmaxcannonade', 'gmaxvinelash', 'gmaxwildfire',
			];
			let success = false;
			const sourceSideConditions = source.side.sideConditions;
			const targetSideConditions = source.side.foe.sideConditions;
			const sourceTemp: typeof sourceSideConditions = {};
			const targetTemp: typeof targetSideConditions = {};
			for (const id in sourceSideConditions) {
				if (!sideConditions.includes(id)) continue;
				sourceTemp[id] = sourceSideConditions[id];
				delete sourceSideConditions[id];
				success = true;
			}
			for (const id in targetSideConditions) {
				if (!sideConditions.includes(id)) continue;
				targetTemp[id] = targetSideConditions[id];
				delete targetSideConditions[id];
				success = true;
			}
			if (source.side.foe.sideConditions['fishingTokens']?.count > 0 ||
				source.side.sideConditions['fishingTokens']?.count > 0) {
				const tempT = source.side.foe.sideConditions['fishingTokens']?.count || 0;
				const tempS = source.side.sideConditions['fishingTokens']?.count || 0;
				(source.side.foe as any).removeFishingTokens(tempT);
				(source.side.foe as any).addFishingTokens(tempS);
				(source.side as any).removeFishingTokens(tempS);
				(source.side as any).addFishingTokens(tempT);
			}
			for (const id in sourceTemp) {
				targetSideConditions[id] = sourceTemp[id];
			}
			for (const id in targetTemp) {
				sourceSideConditions[id] = targetTemp[id];
			}
			this.add('-swapsideconditions');
			if (!success) return false;
			this.add('-activate', source, 'move: Court Change');
		},
	},
	lethalhug: {
		name: "Lethal Hug",
		type: "Silly",
		category: "Physical",
		basePower: 90,
		accuracy: 10001,
		pp: 10,
		desc: "User recovers 1/8 max HP if this KOs a target.",
		shortDesc: "User recovers 1/8 max HP if this KOs a target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Body Slam", target);
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (!target || target.fainted || target.hp <= 0) this.heal(pokemon.maxhp / 8, pokemon, target, move);
		},
		target: "normal",
	},
	brainrotcudgel: {
		name: "Brainrot Cudgel",
		type: "Silly",
		category: "Physical",
		basePower: 70,
		accuracy: 100,
		pp: 10,
		desc: "Always results in a critical hit.",
		shortDesc: "Always results in a critical hit.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		willCrit: true,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Ivy Cudgel Rock", target);
		},
		target: "normal",
	},

	// slate 5
	maldfist: {
		name: "Mald Fist",
		type: "Ghost",
		category: "Physical",
		accuracy: 100,
		pp: 16,
		noPPBoosts: true,
		basePower: 50,
		desc: "+10 power for each PP used.",
		shortDesc: "+10 power for each PP used.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, punch: 1, contact: 1 },
		basePowerCallback(pokemon, target, move) {
			const callerMoveId = move.sourceEffect || move.id;
			const moveSlotPP =
				callerMoveId === 'instruct' ? pokemon.getMoveData(move.id)?.pp || 0 :
				pokemon.getMoveData(callerMoveId)?.pp || 0;
			return move.basePower + 10 * (move.pp - moveSlotPP - 1);
		},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rage Fist", target);
		},
		target: "normal",
	},
	airhorn: {
		name: "Air Horn",
		type: "Silly",
		category: "Special",
		basePower: 55,
		accuracy: 100,
		pp: 10,
		desc: "Guaranteed crit if either Pokemon used Big Button.",
		shortDesc: "Guaranteed crit if either Pokemon used Big Button.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Boomburst", target);
		},
		onModifyMove(move, pokemon, target) {
			if (pokemon.volatiles['bigbutton'] || target?.volatiles['bigbutton']) move.willCrit = true;
		},
		target: "normal",
	},
	balatroblast: {
		name: "Balatro Blast",
		type: "Silly",
		category: "Special",
		basePower: 40,
		basePowerCallback(pokemon, target, move) {
			if (!pokemon.side.sideConditions['trumpcard']) pokemon.side.addSideCondition('trumpcard');
			const bp = move.basePower + 20 * pokemon.side.sideConditions['trumpcard'].count;
			this.debug(`BP: ${bp}`);
			this.add('-message', `${move.name} has ${bp} BP!`);
			return bp;
		},
		accuracy: 100,
		pp: 10,
		desc: "+20 power for each time an ally used Trump Card.",
		shortDesc: "+20 power for each time an ally used Trump Card.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Hyper Beam", target);
		},
		target: "normal",
	},
	fiendfire: {
		name: "Fiend Fire",
		type: "Fire",
		category: "Special",
		basePower: 50,
		accuracy: 100,
		pp: 10,
		desc: "User's side loses all of its tokens; this move hits for the amount of tokens removed, with a maximum of 4 times.",
		shortDesc: "Consumes user's tokens; hits for that many tokens, max 4.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Magma Storm", target);
		},
		onModifyMove(move, pokemon, target) {
			const pokeSide = pokemon.side;
			if (pokeSide.sideConditions['fishingTokens']?.count > 0) {
				const hits = Math.min(pokeSide.sideConditions['fishingTokens']?.count, 4);
				(pokeSide as any).removeFishingTokens(pokeSide.sideConditions['fishingTokens']?.count);
				move.multihit = hits;
			}
		},
		target: "normal",
	},
	jurassicfeast: {
		name: "Jurassic Feast",
		type: "Rock",
		category: "Physical",
		basePower: 80,
		accuracy: 100,
		pp: 10,
		desc: "Always crits and burns Lemon-type or fish Pokemon.",
		shortDesc: "Always crits and burns Lemon-type or fish Pokemon.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Tar Shot", target);
		},
		onModifyMove(move, pokemon, target) {
			if (target?.hasType('Lemon') || target?.baseSpecies.m.fish) move.willCrit = true;
		},
		onAfterHit(target, source, move) {
			if (target.hasType('Lemon') || target.baseSpecies.m.fish) {
				target.trySetStatus('brn');
			}
		},
		target: "normal",
	},
	singleironbash: {
		name: "Single Iron Bash",
		type: "Steel",
		category: "Physical",
		basePower: 111,
		accuracy: true,
		pp: 11,
		noPPBoosts: true,
		desc: "11% chance to make the target flinch.",
		shortDesc: "11% chance to make the target flinch.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, punch: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Double Iron Bash", target);
		},
		secondary: {
			chance: 11,
			volatileStatus: 'flinch',
		},
		target: "normal",
	},
	handofspace: {
		name: "Hand of Space",
		type: "Water",
		category: "Special",
		basePower: 100,
		basePowerCallback(pokemon, target, move) {
			if (target.baseSpecies.m.diamondHand) return move.basePower * 1.5;
			return move.basePower;
		},
		accuracy: 100,
		pp: 10,
		desc: "Deals 1.5x damage to Diamond Hand members.",
		shortDesc: "Deals 1.5x damage to Diamond Hand members.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Spacial Rend", target);
		},
		target: "normal",
	},
	fishburn: {
		name: "Fish Burn",
		type: "Fire",
		category: "Special",
		basePower: 80,
		basePowerCallback(pokemon, target, move) {
			if ((target.side as any).removeFishingTokens(1)) {
				return move.basePower * 1.5;
			}
			return move.basePower;
		},
		accuracy: 100,
		pp: 10,
		desc: "-1 foe's Fishing Token to deal 1.5x damage.",
		shortDesc: "-1 foe's Fishing Token to deal 1.5x damage.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		m: { fishing: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Burn Up", target);
		},
		target: "normal",
	},
	enchantedboomerang: {
		name: "Enchanted Boomerang",
		type: "Fairy",
		category: "Physical",
		basePower: 50,
		accuracy: 100,
		pp: 10,
		desc: "Hits twice. Special if user's SpA > Atk.",
		shortDesc: "Hits twice. Special if user's SpA > Atk.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Bonemerang", target);
		},
		onModifyMove(move, pokemon) {
			if (pokemon.getStat('atk', false, true) < pokemon.getStat('spa', false, true)) move.category = 'Special';
		},
		multihit: 2,
		target: "normal",
	},
	teratriplebasedballbarrage: {
		name: "Tera Triple Basedball Barrage",
		type: "Stellar",
		category: "Physical",
		basePower: 1,
		accuracy: true,
		pp: 1,
		shortDesc: "",
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Astral Barrage", target);
		},
		isZ: "stellariumz",
		target: "normal",
	},

	// slate 6
	ironfist: {
		name: "Iron Fist",
		type: "Steel",
		category: "Physical",
		basePower: 90,
		accuracy: 100,
		pp: 10,
		desc: "Raises user's and target's Defense by 1.",
		shortDesc: "Raises user's and target's Defense by 1.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, punch: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Double Iron Bash", target);
		},
		boosts: {
			def: 1,
		},
		self: {
			boosts: {
				def: 1,
			},
		},
		target: "normal",
	},
	fertilesoil: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fertile Soil",
		desc: "Inflicts foes with Leech Seed on switchin. Single use.",
		shortDesc: "Inflicts foes with Leech Seed on switchin. Single use.",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1 },
		sideCondition: 'fertilesoil',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Fertile Soil');
			},
			onEntryHazard(pokemon) {
				if (pokemon.hasType('Grass') || pokemon.hasItem('heavydutyboots') || pokemon.hasAbility('divininghorn')) return;
				if (!pokemon.adjacentFoes().length) return;
				const target = this.sample(pokemon.adjacentFoes());
				pokemon.addVolatile('leechseed', target);
				pokemon.side.removeSideCondition('fertilesoil');
				this.add('-sideend', pokemon.side, 'move: Fertile Soil', `[of] ${pokemon}`);
			},
		},
		target: "foeSide",
		type: "Grass",
		zMove: { boost: { def: 1 } },
		contestType: "Clever",
	},
	epicbeam: {
		name: "Epic Beam",
		type: "Ice",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 40,
		desc: "The effect of this move is hidden. (check the Iron Fist spreadsheet to see the effect)",
		shortDesc: "Epic Beam",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onTry(source) {
			if (source.side.pokemonLeft > 1) return;
			this.attrLastMove('[still]');
			this.add('-fail', source, 'move: Epic Beam');
			return null;
		},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Prismatic Laser", target);
		},
		onModifyMove(move, pokemon, target) {
			move.category = 'Special';
			move.type = 'Normal';
			move.basePower = 300;
		},
		onAfterHit(target, source) {
			source.side.addSlotCondition(source, 'epicbeam');
		},
		// wtf
		selfSwitch: true,
		condition: {
			duration: 1,
			// sacrificing implemented in side.ts, kind of
		},
		target: "normal",
	},
	homerun: {
		name: "Home Run",
		type: "Silly",
		category: "Physical",
		basePower: 40,
		accuracy: 100,
		pp: 15,
		desc: "Usually goes first. 2x power if target is Baseballed.",
		shortDesc: "Usually goes first. 2x power if target is Baseballed.",
		priority: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Brutal Swing", target);
		},
		onBasePower(basePower, pokemon, target) {
			if (target.status === 'baseball') return this.chainModify(2);
		},
		target: "normal",
	},
	chaospotion: {
		name: "Chaos Potion",
		type: "Psychic",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "Turns the user into a random Pokemon.",
		shortDesc: "Turns the user into a random Pokemon.",
		priority: 2,
		flags: { snatch: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Transform", target);
		},
		onHit(pokemon) {
			if (!pokemon.hp) return;
			const pokemons = this.dex.species.all();
			const randomPokemon = this.sample(pokemons);
			pokemon.formeChange(randomPokemon);
			this.add('-message', `${pokemon.name} transformed into ${randomPokemon}!`);
		},
		target: "self",
	},
	justicepotion: {
		name: "Justice Potion",
		type: "Psychic",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "Turns the target into a random Pokemon.",
		shortDesc: "Turns the target into a random Pokemon.",
		priority: -2,
		flags: { protect: 1, mirror: 1, reflectable: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Acid Spray", target);
		},
		onHit(pokemon) {
			if (!pokemon.hp) return;
			const pokemons = this.dex.species.all();
			const randomPokemon = this.sample(pokemons);
			pokemon.formeChange(randomPokemon);
			this.add('-message', `${pokemon.name} transformed into ${randomPokemon}!`);
		},
		target: "normal",
	},
	graveyard: {
		name: "Graveyard",
		type: "Ghost",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 5,
		desc: "For 5 turns, +Ghost and damages non-Ghost/Darks/Normals.",
		shortDesc: "For 5 turns, +Ghost and damages non-Ghost/Darks/Normals.",
		priority: 0,
		flags: { metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Sunny Day", target);
		},
		weather: 'graveyard',
		target: "all",
	},
	pieblast: {
		name: "Pie Blast",
		type: "Silly",
		category: "Special",
		basePower: 80,
		accuracy: 100,
		pp: 15,
		desc: "100% chance to lower the target's Speed by 1.",
		shortDesc: "100% chance to lower the target's Speed by 1.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Mind Blown", target);
		},
		secondary: {
			chance: 100,
			boosts: {
				spe: -1,
			},
		},
		target: "normal",
	},
	multiattack: {
		inherit: true,
		desc: "Type = Memory. Special if user's Sp. Atk > Atk.",
		shortDesc: "Type = Memory. Special if user's Sp. Atk > Atk.",
		onModifyMove(move, pokemon) {
			if (pokemon.getStat('atk', false, true) < pokemon.getStat('spa', false, true)) move.category = 'Special';
		},
	},
	citrusbomb: {
		accuracy: 85,
		basePower: 60,
		category: "Special",
		name: "Citrus Bomb",
		desc: "Target's accuracy is lowered by 1 stage for 3 turns.",
		shortDesc: "Target's accuracy is lowered by 1 stage for 3 turns.",
		pp: 10,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		condition: {
			noCopy: true,
			duration: 4,
			onStart(pokemon) {
				this.add('-start', pokemon, 'Citrus Bomb');
			},
			onUpdate(pokemon) {
				if (this.effectState.source && !this.effectState.source.isActive) {
					pokemon.removeVolatile('citrusbomb');
				}
			},
			onResidualOrder: 14,
			onResidual(pokemon) {
				this.boost({ accuracy: -1 }, pokemon, this.effectState.source);
			},
			onEnd(pokemon) {
				this.add('-end', pokemon, 'Citrus Bomb', '[silent]');
			},
		},
		secondary: {
			chance: 100,
			volatileStatus: 'citrusbomb',
		},
		target: "normal",
		type: "Lemon",
	},

	// slate 7
	clash: {
		name: "Clash",
		type: "Fighting",
		category: "Physical",
		basePower: 100,
		accuracy: 100,
		pp: 10,
		desc: "Fails if this Pokemon has a Status move.",
		shortDesc: "Fails if this Pokemon has a Status move.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "First Impression", target);
		},
		onTry(pokemon) {
			for (const moveSlot of pokemon.moveSlots) {
				const temp = this.dex.moves.get(moveSlot.id);
				if (temp.category === 'Status') return false;
			}
		},
		target: "normal",
	},
	anofferyoucantrefuse: {
		name: "An Offer You Can't Refuse",
		type: "Bug",
		category: "Physical",
		basePower: 90,
		accuracy: 100,
		pp: 10,
		desc: "User sets a Madness Counter on its side.",
		shortDesc: "User sets a Madness Counter on its side.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Pay Day", target);
		},
		onAfterHit(target, source) {
			source.side.addSideCondition('madnesscounter');
		},
		target: "normal",
	},
	lemonbash: {
		name: "Lemon Bash",
		type: "Lemon",
		category: "Physical",
		basePower: 85,
		accuracy: 100,
		pp: 15,
		desc: "20% chance to lower the target's Def by 1.",
		shortDesc: "20% chance to lower the target's Def by 1.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Double-Edge", target);
		},
		secondary: {
			chance: 20,
			boosts: {
				def: -1,
			},
		},
		target: "normal",
	},
	springyfist: {
		accuracy: 100,
		basePower: 30,
		category: "Physical",
		name: "Springy Fist",
		desc: "User switches out. Disables the target's last move.",
		shortDesc: "User switches out. Disables the target's last move.",
		pp: 15,
		priority: 1,
		flags: { contact: 1, punch: 1, protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Dizzy Punch", target);
		},
		onAfterHit(target, source) {
			if (target.lastMove?.isZ || target.lastMove?.isMax || target.lastMove?.id === 'struggle') return;
			target.addVolatile('disable');
		},
		selfSwitch: true,
		target: "normal",
		type: "Psychic",
	},
	focusblast: {
		inherit: true,
		accuracy: 80,
	},
	recycle: {
		inherit: true,
		desc: "Restores the items the user's party last used.",
		shortDesc: "Restores the items the user's party last used.",
		onHit(target, source) {
			let success = false;
			const allies = [...target.side.pokemon, ...target.side.allySide?.pokemon || []];
			for (const ally of allies) {
				if (ally.item || !ally.lastItem) continue;
				const item = ally.lastItem;
				ally.lastItem = '';
				this.add('-item', ally, this.dex.items.get(item), '[from] move: Recycle');
				ally.setItem(item);
				success = true;
			}
			return success;
		},
	},

	// slate 8
	necromancy: {
		name: "Necromancy",
		type: "Ghost",
		category: "Special",
		basePower: 60,
		basePowerCallback(pokemon, target, move) {
			return 60 + 20 * Math.min(pokemon.side.totalFainted, 5);
		},
		accuracy: 90,
		pp: 5,
		desc: "+20 power for each fainted ally. Graveyard: can't miss.",
		shortDesc: "+20 power for each fainted ally. Graveyard: can't miss.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onTryMove(attacker, defender, move) {
			return attacker.side.totalFainted > 0;
		},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Last Respects", target);
		},
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'graveyard':
				move.accuracy = true;
				break;
			}
		},
		target: "normal",
	},
	snowflakeshuriken: {
		name: "Snowflake Shuriken",
		type: "Ice",
		category: "Special",
		basePower: 20,
		accuracy: 100,
		pp: 20,
		desc: "Usually goes first. Hits 3 times.",
		shortDesc: "Usually goes first. Hits 3 times.",
		priority: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		multihit: 3,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Icicle Spear", target);
		},
		target: "normal",
	},
	wildhunt: {
		name: "Wild Hunt",
		type: "Fairy",
		category: "Physical",
		basePower: 120,
		accuracy: 85,
		pp: 10,
		desc: "No additional effect.",
		shortDesc: "No additional effect.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Power Whip", target);
		},
		target: "normal",
	},
	flytrap: {
		name: "Flytrap",
		type: "Grass",
		category: "Physical",
		basePower: 70,
		accuracy: 100,
		pp: 20,
		desc: "Super effective against Bug-types.",
		shortDesc: "Super effective against Bug-types.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Snap Trap", target);
		},
		onEffectiveness(typeMod, target, type) {
			if (type === 'Bug') return 1;
		},
		target: "normal",
	},
	twineedle: {
		inherit: true,
		desc: "Hits 2-5 times. 20% chance to poison regardless of typing.",
		shortDesc: "Hits 2-5 times. 20% chance to poison regardless of typing.",
		multihit: [2, 5],
		beforeTurnCallback(pokemon) {
			pokemon.addVolatile('twineedle');
		},
		condition: {
			duration: 1,
			noCopy: true,
			onStart(target) {
				target.addVolatile('ability:corrosion');
			},
			onEnd(target) {
				target.removeVolatile('ability:corrosion');
			},
		},
	},
	wariopicrosspuzzle4g: {
		name: "Wario Picross Puzzle 4G",
		type: "Rock",
		category: "Special",
		basePower: 95,
		accuracy: 100,
		pp: 10,
		desc: "10% chance to Baseball the target.",
		shortDesc: "10% chance to Baseball the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Power Gem", target);
		},
		secondary: {
			chance: 10,
			status: 'baseball',
		},
		target: "normal",
	},
	blazeball: {
		name: "Blazeball",
		type: "Fire",
		category: "Special",
		basePower: 160,
		basePowerCallback(pokemon, target, move) {
			if (pokemon === target || move.target === 'self') {
				this.debug("BP halved in hitting self");
				return move.basePower / 2;
			}
			return move.basePower;
		},
		accuracy: 100,
		pp: 10,
		desc: "After using this move, the user then attacks itself with the same move at half power.",
		shortDesc: "User also hits self at half power.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Burn Up", target);
		},
		onAfterHit(target, source, move) {
			if (source.hp && source.lastMove?.target !== 'self') {
				move.target = 'self';
				this.actions.useMove(move.id, source, { target: source });
			}
		},
		target: "normal",
	},
	perfectfreeze: {
		num: -1012,
		accuracy: 100,
		basePower: 100,
		category: "Special",
		name: "Perfect Freeze",
		pp: 1,
		noPPBoosts: true,
		priority: 0,
		flags: { protect: 1, mirror: 1, recharge: 1 },
		secondary: {
			chance: 100,
			status: 'frz',
		},
		self: {
			volatileStatus: 'mustrecharge',
		},
		onTryMove() {
			this.attrLastMove('[still]');
		},
		onPrepareHit(target, source) {
			this.add('-anim', source, 'Sheer Cold', target);
		},
		/* mindBlownRecoil: true,
		onAfterMove(pokemon, target, move) {
			if (move.mindBlownRecoil && !move.multihit) {
				const hpBeforeRecoil = pokemon.hp;
				this.damage(Math.round(pokemon.maxhp / 2), pokemon, pokemon, this.dex.conditions.get('Perfect Freeze'), true);
				if (pokemon.hp <= pokemon.maxhp / 2 && hpBeforeRecoil > pokemon.maxhp / 2) {
					this.runEvent('EmergencyExit', pokemon, pokemon);
				}
			}
		}, */
		target: "normal",
		type: "Ice",
		contestType: "Cool",
		desc: "100% chance to freeze. User must recharge.",
		shortDesc: "100% chance to freeze. User must recharge.",

	},
	energytank: {
		name: "Energy Tank",
		type: "Steel",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "Heals 1/3 max HP, Endure. Cannot be selected twice in a row.",
		shortDesc: "Heals 1/3 max HP, Endure. Cannot be selected twice in a row.",
		priority: 3,
		flags: { snatch: 1, metronome: 1, cantusetwice: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Synthesis", pokemon);
		},
		heal: [1, 3],
		volatileStatus: 'endure',
		target: "self",
	},
	zekromkick: {
		name: "Zekrom Kick",
		type: "Dragon",
		category: "Physical",
		basePower: 45,
		basePowerCallback(pokemon, target, move) {
			if (pokemon.species.id === 'zekrom') return move.basePower * 2;
			return move.basePower;
		},
		accuracy: 100,
		pp: 15,
		desc: "Zekrom: 2x power. Else transforms into Zekrom.",
		shortDesc: "Zekrom: 2x power. Else transforms into Zekrom.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		m: { foot: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Thunderous Kick", target);
			this.add(`c:|${Math.floor(Date.now() / 1000)}|${pokemon.name}|shut up idiot ジェイ絵ジェ (ZEKROM KICK)`);
		},
		onAfterMoveSecondarySelf(target, source, move) {
			if (target.species.id !== 'zekrom') target.formeChange('Zekrom', this.effect, false, '0', '[msg]');
		},
		target: "normal",
	},
	bakingblast: {
		accuracy: 100,
		basePower: 100,
		category: "Physical",
		name: "Baking Blast",
		desc: "+2 Def/+1 Acc on contact with user before it moves.",
		shortDesc: "+2 Def/+1 Acc on contact with user before it moves.",
		pp: 15,
		priority: -3,
		flags: { protect: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failinstruct: 1, bullet: 1 },
		priorityChargeCallback(pokemon) {
			pokemon.addVolatile('bakingblast');
		},
		condition: {
			duration: 1,
			onStart(pokemon) {
				this.add('-singleturn', pokemon, 'move: Baking Blast');
			},
			onHit(target, source, move) {
				if (this.checkMoveMakesContact(move, source, target)) {
					this.boost({ def: 2, accuracy: 1 }, target);
				}
			},
		},
		// FIXME: onMoveAborted(pokemon) {pokemon.removeVolatile('beakblast')},
		onAfterMove(pokemon) {
			pokemon.removeVolatile('bakingblast');
		},
		target: "normal",
		type: "Silly",
		contestType: "Tough",
	},
	deathgrip: {
		num: 3015,
		accuracy: 100,
		basePower: 90,
		category: "Physical",
		desc: "Prevents the target from using pivoting moves.",
		shortDesc: "Prevents the target from using pivoting moves.",
		name: "Death Grip",
		pp: 10,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1 },
		onPrepareHit(target, source, move) {
			this.attrLastMove('[still]');
			this.add('-anim', source, "Octolock", target);
		},
		volatileStatus: 'deathgrip',
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'Death Grip');
			},
			onDisableMove(pokemon) {
				for (const moveSlot of pokemon.moveSlots) {
					const move = this.dex.moves.get(moveSlot.id);
					if (move.selfSwitch) {
						pokemon.disableMove(moveSlot.id);
					}
				}
			},

		},
		target: "normal",
		type: "Dark",
		contestType: "Tough",
	},

	// slate 9
	trumpcard: {
		inherit: true,
		shortDesc: "Phys if Atk > SpA, 40/60/90/150/250 BP per -PP.",
		basePowerCallback(source, target, move) {
			const callerMoveId = move.sourceEffect || move.id;
			const moveSlot = callerMoveId === 'instruct' ? source.getMoveData(move.id) : source.getMoveData(callerMoveId);
			let bp;
			if (!moveSlot) {
				bp = 40;
			} else {
				switch (moveSlot.pp) {
				case 0:
					bp = 250;
					break;
				case 1:
					bp = 150;
					break;
				case 2:
					bp = 90;
					break;
				case 3:
					bp = 60;
					break;
				default:
					bp = 40;
					break;
				}
			}

			this.debug(`BP: ${bp}`);
			return bp;
		},
		onPrepareHit(target, source, move) {
			if (move.multihit) return;
			if (!source.side.sideConditions['trumpcard']) source.side.addSideCondition('trumpcard');
			source.side.sideConditions['trumpcard'].count++;
		},
		onTryHit(target, source, move) {
			if (!move.multihit) return;
			if (!source.side.sideConditions['trumpcard']) source.side.addSideCondition('trumpcard');
			source.side.sideConditions['trumpcard'].count++;
		},
		onModifyMove(move, pokemon) {
			if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) move.category = 'Physical';
		},
		condition: {
			onStart(side) {
				this.effectState.count = 0;
			},
		},
	},
	racism2: {
		name: "Racism 2",
		type: "Dark",
		category: "Special",
		basePower: 82,
		accuracy: 100,
		pp: 15,
		desc: "25% chance to transform the target into Ferrothorn for 3 turns.",
		shortDesc: "25% chance to transform the target into Ferrothorn for 3 turns.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Taunt", target);
		},
		secondary: {
			chance: 25,
			volatileStatus: 'racism2',
		},
		condition: {
			noCopy: true,
			duration: 3,
			onStart(pokemon) {
				pokemon.formeChange('Ferrothorn');
			},
			onEnd(pokemon) {
				pokemon.formeChange(pokemon.baseSpecies.name);
			},
		},
		target: "normal",
	},
	citron: {
		name: "Citron",
		type: "Lemon",
		category: "Special",
		basePower: 80,
		accuracy: 100,
		pp: 10,
		desc: "Hits all adjacent foes.",
		shortDesc: "Hits all adjacent foes.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Overdrive", target);
		},
		target: "allAdjacentFoes",
	},
	citronoverload: {
		name: "CITRON OVERLOAD",
		type: "Lemon",
		category: "Special",
		basePower: 145,
		accuracy: true,
		pp: 1,
		desc: "Hits all adjacent foes. All Pokemon become Lemon-type.",
		shortDesc: "Hits all adjacent foes. All Pokemon become Lemon-type.",
		priority: 0,
		flags: { sound: 1 },
		isZ: 'citroniumz',
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Boomburst", target);
		},
		onAfterHit(target, pokemon, move) {
			this.add('-fieldactivate', 'move: CITRON OVERLOAD');
			for (const poke of this.getAllActive()) {
				if (poke.setType('Lemon')) {
					this.add('-start', poke, 'typechange', 'Lemon');
				}
			}
		},
		target: "allAdjacentFoes",
	},
	everstormhalberd: {
		name: "Everstorm Halberd",
		type: "Dragon",
		category: "Physical",
		basePower: 0,
		damageCallback(pokemon, target) {
			return !this.dex.mod('gen9').species.get(target.baseSpecies.id).exists ? 200 : 150;
		},
		accuracy: 90,
		pp: 5,
		desc: "Deals 150 damage; 200 to fakemon.",
		shortDesc: "Deals 150 damage; 200 to fakemon.",
		priority: -2,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Dragon Hammer", target);
		},
		target: "normal",
	},
	absolutezero: {
		name: "Absolute Zero",
		type: "Ice",
		category: "Special",
		basePower: 80,
		accuracy: 80,
		pp: 10,
		desc: "Frigid Terrain: 1.5x power, lowers Speed by 2.",
		shortDesc: "Frigid Terrain: 1.5x power, lowers Speed by 2.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Sheer Cold", target);
		},
		onBasePower(basePower, source) {
			if (this.field.isTerrain('frigidterrain') && source.isGrounded()) {
				this.debug('terrain buff');
				return this.chainModify(1.5);
			}
		},
		onModifyMove(move, source, target) {
			if (this.field.isTerrain('frigidterrain') && source.isGrounded()) {
				move.secondaries = [];
				move.secondaries.push({
					chance: 100,
					boosts: {
						spe: -2,
					},
				});
			}
		},
		target: "normal",
	},
	yoshisisland: {
		name: "Yoshi's Island",
		type: "Normal",
		category: "Physical",
		basePower: 180,
		accuracy: 100,
		pp: 5,
		desc: "Hits all adjacent Pokemon. User faints and gains 3 Fishing Tokens.",
		shortDesc: "User faints and gains 3 Fishing Tokens.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		selfdestruct: "always",
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Explosion", target);
		},
		onAfterHit(target, source) {
			(source.side as any).addFishingTokens(3);
		},
		onAfterSubDamage(damage, target, source) {
			(source.side as any).addFishingTokens(3);
		},
		target: "allAdjacent",
	},
	fuckaroundandfindout: {
		name: "Fuck Around and Find Out",
		type: "Silly",
		category: "Physical",
		basePower: 120,
		accuracy: 100,
		pp: 15,
		desc: "Has 50% recoil unless it KOs the target.",
		shortDesc: "Has 50% recoil unless it KOs the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		recoil: [1, 2],
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			const moves = this.dex.moves.all();
			this.add('-anim', pokemon, this.sample(moves).name, target);
		},
		beforeTurnCallback(pokemon) {
			pokemon.addVolatile('fuckaroundandfindout');
		},
		condition: {
			duration: 1,
			noCopy: true,
			onSourceDamagingHit(damage, target, source, move) {
				if (target.hp <= 0) {
					source.addVolatile("ability:rockhead");
				}
			},
			onEnd(pokemon) {
				pokemon.removeVolatile("ability:rockhead");
			},
		},
		target: "normal",
	},
	'5bigdooms': {
		accuracy: 100,
		basePower: 28,
		category: "Special",
		name: "5 Big Dooms",
		desc: "Hits 5 times, 2 turns after being used.",
		shortDesc: "Hits 5 times, 2 turns after being used.",
		pp: 5,
		priority: 0,
		flags: { metronome: 1, futuremove: 1 },
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: '5bigdooms',
				source,
				moveData: {
					id: '5bigdooms',
					name: "5 Big Dooms",
					accuracy: 100,
					basePower: 28,
					category: "Special",
					priority: 0,
					flags: { metronome: 1, futuremove: 1 },
					multihit: 5,
					effectType: 'Move',
					type: 'Dark',
				},
			});
			this.add('-start', source, '5 Big Dooms');
			return this.NOT_FAIL;
		},
		target: "normal",
		type: "Dark",
		contestType: "Beautiful",
	},
	snagphone: {
		name: "Snag Phone",
		type: "Lemon",
		category: "Physical",
		basePower: 20,
		accuracy: 100,
		pp: 10,
		desc: "Steals the target's item if user is not holding one. User switches out.",
		shortDesc: "Steals the target's item if user is not holding one. User switches out.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		selfSwitch: true,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Thief", target);
		},
		onAfterHit(target, source, move) {
			if (source.item || source.volatiles['gem']) {
				return;
			}
			const yourItem = target.takeItem(source);
			if (!yourItem) {
				return;
			}
			if (!this.singleEvent('TakeItem', yourItem, target.itemState, source, target, move, yourItem) ||
				!source.setItem(yourItem)) {
				target.item = yourItem.id; // bypass setItem so we don't break choicelock or anything
				return;
			}
			this.add('-enditem', target, yourItem, '[silent]', '[from] move: Snag Phone', `[of] ${source}`);
			this.add('-item', source, yourItem, '[from] move: Snag Phone', `[of] ${target}`);
		},
		target: "normal",
	},

	// slate 10
	lemonthrow: {
		name: "Lemon Throw",
		type: "Lemon",
		category: "Physical",
		basePower: 25,
		accuracy: 90,
		pp: 10,
		desc: "Hits 2-5 times.",
		shortDesc: "Hits 2-5 times.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rock Blast", target);
		},
		multihit: [2, 5],
		target: "normal",
	},
	eatmyshorts: {
		name: "Eat My Shorts!",
		type: "Lemon",
		category: "Special",
		basePower: 85,
		accuracy: 100,
		pp: 10,
		desc: "For 2 turns, the target cannot use status moves.",
		shortDesc: "For 2 turns, the target cannot use status moves.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Taunt", target);
		},
		condition: {
			duration: 2,
			onStart(target) {
				if (target.activeTurns && !this.queue.willMove(target)) {
					this.effectState.duration!++;
				}
				this.add('-start', target, 'move: Taunt');
			},
			onResidualOrder: 15,
			onEnd(target) {
				this.add('-end', target, 'move: Taunt');
			},
			onDisableMove(pokemon) {
				for (const moveSlot of pokemon.moveSlots) {
					const move = this.dex.moves.get(moveSlot.id);
					if (move.category === 'Status' && move.id !== 'mefirst') {
						pokemon.disableMove(moveSlot.id);
					}
				}
			},
			onBeforeMovePriority: 5,
			onBeforeMove(attacker, defender, move) {
				if (!move.isZ && !move.isMax && move.category === 'Status' && move.id !== 'mefirst') {
					this.add('cant', attacker, 'move: Taunt', move);
					return false;
				}
			},
		},
		secondary: {
			chance: 100,
			onHit(target) {
				target.addVolatile('eatmyshorts');
			},
		},
		target: "normal",
	},
	citrusrend: {
		name: "Citrus Rend",
		type: "Lemon",
		category: "Physical",
		basePower: 70,
		basePowerCallback(pokemon, target, move) {
			if (target.newlySwitched || this.queue.willMove(target)) {
				this.debug('Fishious Rend damage boost');
				return move.basePower * 2;
			}
			this.debug('Fishious Rend NOT boosted');
			return move.basePower;
		},
		accuracy: 100,
		pp: 15,
		desc: "Doubled power if user moves before the target.",
		shortDesc: "Doubled power if user moves before the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bite: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Fishious Rend", target);
		},
		target: "normal",
	},
	decoyanvil: {
		name: "Decoy Anvil",
		type: "Silly",
		category: "Special",
		basePower: 110,
		accuracy: 100,
		pp: 10,
		desc: "Lowers user's Sp. Atk by 1.",
		shortDesc: "Lowers user's Sp. Atk by 1.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rock Tomb", target);
			this.add('-anim', pokemon, "Core Enforcer", target);
		},
		self: {
			boosts: {
				spa: -1,
			},
		},
		target: "normal",
	},
	anvildrop: {
		name: "Anvil Drop",
		type: "Steel",
		category: "Physical",
		basePower: 80,
		accuracy: 100,
		pp: 5,
		desc: "Hits in 2 turns. Sets Stealth Rock.",
		shortDesc: "Hits in 2 turns. Sets Stealth Rock.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		ignoreImmunity: true,
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: 'anvildrop',
				source,
				moveData: {
					id: 'anvildrop',
					name: "Anvil Drop",
					accuracy: 100,
					basePower: 80,
					category: "Physical",
					priority: 0,
					flags: { allyanim: 1, metronome: 1, futuremove: 1 },
					ignoreImmunity: false,
					effectType: 'Move',
					type: 'Steel',
					// @ts-expect-error assigning function
					onAfterHit(_, __, move) {
						if (!move.hasSheerForce && source.hp) {
							for (const side of source.side.foeSidesWithConditions()) {
								side.addSideCondition('stealthrock');
							}
						}
					},
					// @ts-expect-error assigning function
					onAfterSubDamage(damage, _, __, move) {
						if (!move.hasSheerForce && source.hp) {
							for (const side of source.side.foeSidesWithConditions()) {
								side.addSideCondition('stealthrock');
							}
						}
					},
				},
			});
			this.add('-start', source, 'move: Future Sight');
			return this.NOT_FAIL;
		},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Doom Desire", target);
		},
		target: "normal",
	},
	fishield: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fishield",
		desc: "Protects from moves. Attack: +1 Fishing Token.",
		shortDesc: "Protects from moves. Attack: +1 Fishing Token.",
		pp: 10,
		priority: 4,
		flags: { metronome: 1, noassist: 1, failcopycat: 1 },
		m: { fishing: 1 },
		stallingMove: true,
		volatileStatus: 'fishield',
		onPrepareHit(pokemon) {
			return !!this.queue.willAct() && this.runEvent('StallMove', pokemon);
		},
		onHit(pokemon) {
			pokemon.addVolatile('stall');
		},
		condition: {
			duration: 1,
			onStart(target) {
				this.add('-singleturn', target, 'move: Protect');
			},
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) {
					if (['gmaxoneblow', 'gmaxrapidflow'].includes(move.id)) return;
					if (move.isZ || move.isMax) target.getMoveHitData(move).bypassProtect = true;
					return;
				}
				if (move.smartTarget) {
					move.smartTarget = false;
				} else {
					this.add('-activate', target, 'move: Protect');
				}
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) {
					// Outrage counter is reset
					if (source.volatiles['lockedmove'].duration === 2) {
						delete source.volatiles['lockedmove'];
					}
				}
				if (move.category !== 'Status') {
					(target.side as any).addFishingTokens(1);
				}
				return this.NOT_FAIL;
			},
			onHit(target, source, move) {
				if (move.isZOrMaxPowered) {
					(target.side as any).addFishingTokens(1);
				}
			},
		},
		target: "self",
		type: "Water",
	},
	flotsamhook: {
		name: "Flotsam Hook",
		type: "Water",
		category: "Physical",
		basePower: 85,
		accuracy: 100,
		pp: 10,
		desc: "Has +1 crit ratio for each user's Fishing Token.",
		shortDesc: "Has +1 crit ratio for each user's Fishing Token.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Liquidation", target);
		},
		onModifyMove(move, pokemon) {
			if (!move.critRatio) {
				move.critRatio = pokemon.side.sideConditions['fishingTokens']?.count;
			} else {
				move.critRatio += pokemon.side.sideConditions['fishingTokens']?.count;
			}
		},
		target: "normal",
	},
	youwantfun: {
		name: "You Want Fun?!",
		type: "Dark",
		category: "Physical",
		basePower: 65,
		accuracy: 95,
		pp: 10,
		desc: "Forces the target to switch to a random ally.",
		shortDesc: "Forces the target to switch to a random ally.",
		priority: -6,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		forceSwitch: true,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Pursuit", target);
		},
		target: "normal",
	},
	abominationsjig: {
		name: "Abomination's Jig",
		type: "Silly",
		category: "Physical",
		basePower: 80,
		accuracy: 100,
		pp: 10,
		desc: "30% chance to inflict Insanity on the target.",
		shortDesc: "30% chance to inflict Insanity on the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, dance: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Teeter Dance", target);
		},
		secondary: {
			chance: 30,
			volatileStatus: 'insanity',
		},
		target: "normal",
	},
	catchysong: {
		name: "Catchy Song",
		type: "Silly",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 10,
		desc: "Inflicts the target with Insanity.",
		shortDesc: "Inflicts the target with Insanity.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Sing", target);
		},
		volatileStatus: 'insanity',
		target: "normal",
	},
	bravestbird: {
		name: "Bravest Bird",
		type: "Flying",
		category: "Physical",
		basePower: 150,
		accuracy: 100,
		pp: 1,
		noPPBoosts: true,
		desc: "Has 50% recoil. 10% chance to burn.",
		shortDesc: "Has 50% recoil. 10% chance to burn.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		recoil: [1, 2],
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Brave Bird", target);
		},
		secondary: {
			chance: 10,
			status: 'brn',
		},
		target: "normal",
	},
	bloomdesire: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Bloom Desire",
		desc: "2 turns: 2/3 user's max HP is restored, cure status.",
		shortDesc: "2 turns: 2/3 user's max HP is restored, cure status.",
		pp: 5,
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		slotCondition: 'bloomdesire',
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Wish", target);
		},
		condition: {
			duration: 2,
			onStart(pokemon, source) {
				this.effectState.hp = source.maxhp * 2 / 3;
			},
			onEnd(target) {
				if (target && !target.fainted) {
					const damage = this.heal(this.effectState.hp, target, target);
					if (damage) {
						this.add('-heal', target, target.getHealth, '[from] move: Bloom Desire', '[wisher] ' + this.effectState.source.name);
						target.cureStatus();
					}
				}
			},
		},
		target: "self",
		type: "Grass",
		zMove: { boost: { spd: 1 } },
		contestType: "Cute",
	},
	acidrain: {
		name: "Acid Rain",
		type: "Lemon",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 5,
		desc: "For 5 turns, the weather becomes Acid Rain.",
		shortDesc: "For 5 turns, the weather becomes Acid Rain.",
		priority: 0,
		flags: { protect: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rain Dance", target);
		},
		weather: 'acidrain',
		target: "all",
	},
	makelemonade: {
		name: "Make Lemonade",
		type: "Lemon",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 5,
		desc: "Heals a weather-dependent amount. Lemon-type removed until turn ends.",
		shortDesc: "Heals a weather-dependent amount. Lemon-type removed until turn ends.",
		priority: 0,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
			case 'acidrain':
				factor = 0.667;
				break;
			case 'sunnyday':
			case 'desolateland':
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'hail':
			case 'snowscape':
			case 'graveyard':
				factor = 0.333;
				break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) {
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		self: {
			volatileStatus: 'makelemonade',
		},
		condition: {
			duration: 1,
			onResidualOrder: 25,
			onStart(target) {
				if (target.terastallized) {
					if (target.hasType('Lemon')) {
						this.add('-hint', "If a Terastallized Pokemon uses Make Lemonade, it remains Lemon-type.");
					}
					return false;
				}
				this.add('-singleturn', target, 'move: Make Lemonade');
			},
			onTypePriority: -1,
			onType(types, pokemon) {
				this.effectState.typeWas = types;
				return types.filter(type => type !== 'Lemon');
			},
		},
		target: "self",
	},
	fishmortar: {
		accuracy: 100,
		basePower: 120,
		category: "Special",
		name: "Fish Mortar",
		desc: "Hits two turns after being used.",
		shortDesc: "Hits two turns after being used.",
		pp: 10,
		priority: 0,
		flags: { allyanim: 1, metronome: 1, futuremove: 1 },
		m: { fishing: 1 },
		ignoreImmunity: true,
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: 'fishmortar',
				source,
				moveData: {
					id: 'fishmortar',
					name: "Fish Mortar",
					accuracy: 100,
					basePower: 120,
					category: "Special",
					priority: 0,
					flags: { allyanim: 1, metronome: 1, futuremove: 1, fishing: 1 },
					ignoreImmunity: false,
					effectType: 'Move',
					type: 'Water',
				},
			});
			this.add('-start', source, 'move: Fish Mortar');
			return this.NOT_FAIL;
		},
		target: "normal",
		type: "Water",
		contestType: "Clever",
	},
	stealthanvils: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Stealth Anvils",
		desc: "Flattens the opponent upon entry.",
		shortDesc: "Flattens the opponent upon entry.",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1, nosketch: 1, snatch: 1 },
		sideCondition: 'stealthanvils',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Stealth Anvils');
			},
			onEntryHazard(pokemon) {
				this.add('-message', `${pokemon.name} was flattened!`);
				pokemon.addVolatile('flattened');
			},
		},
		target: "foeSide",
		type: "Steel",
		zMove: { boost: { def: 1 } },
		contestType: "Clever",
	},

	// slate 11
	dragonflurry: {
		name: "Dragon Flurry",
		type: "Dragon",
		category: "Physical",
		basePower: 25,
		accuracy: 100,
		pp: 10,
		desc: "Hits 2-5 times. On the fifth use and after, always hits 5 times.",
		shortDesc: "Hits 2-5 times. 5th use and after: hits 5 times.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Comet Punch", target);
		},
		multihit: [2, 5],
		onModifyMove(move, pokemon) {
			if (pokemon.m.flurry >= 4) move.multihit = 5;
		},
		onAfterMove(pokemon) {
			if (!pokemon.m.flurry) pokemon.m.flurry = 0;
			pokemon.m.flurry++;
		},
		target: "normal",
	},
	awesomemove: {
		name: "awesomemove",
		type: "Stellar",
		category: "Special",
		basePower: 95,
		accuracy: true,
		pp: 10,
		desc: "1.2x power in weather/terrain. Physical if Atk > SpA.",
		shortDesc: "1.2x power in weather/terrain. Physical if Atk > SpA.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Tera Blast", target);
		},
		onModifyMove(move, pokemon) {
			let boosted = false;
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.basePower *= 1.2;
				boosted = true;
				break;
			case 'raindance':
			case 'primordialsea':
				move.basePower *= 1.2;
				boosted = true;
				break;
			case 'sandstorm':
				move.basePower *= 1.2;
				boosted = true;
				break;
			case 'hail':
			case 'snow':
				move.basePower *= 1.2;
				boosted = true;
				break;
			case 'graveyard':
				move.basePower *= 1.2;
				boosted = true;
				break;
			case 'acidrain':
				move.basePower *= 1.2;
				boosted = true;
				break;
			}
			if (!boosted && this.field.terrain && pokemon.isGrounded()) {
				move.basePower *= 1.2;
				this.debug('BP doubled in Terrain');
			}
			this.debug(`BP: ${move.basePower}`);
			if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) move.category = 'Physical';
		},
		target: "normal",
	},
	justthebirdsthesequel: {
		name: "Just The Birds: The Sequel",
		type: "Flying",
		category: "Special",
		basePower: 55,
		accuracy: 100,
		pp: 69,
		noPPBoosts: true,
		desc: "Changes the targets's primary type to Flying and adds the Bird volatile.",
		shortDesc: "Targets's primary type = Flying, adds Bird.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, wind: 1 },
		m: { disaster: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Hurricane", target);
		},
		onHit(target) {
			const currentType = target.getTypes();
			if (currentType[0] === 'Flying') return;
			const newType = ['Flying'];
			for (let i = 1; i < currentType.length; i++) {
				newType.push(currentType[i]);
			}
			if (target.setType(newType)) this.add('-start', target, 'typechange', newType.join('/'));
		},
		volatileStatus: 'justthebirds',
		target: "normal",
	},
	greatestachievement: {
		name: "Greatest Achievement",
		type: "Silly",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 1,
		desc: "Protects allies from damaging attacks. Destroys user's item.",
		shortDesc: "Protects allies from damaging attacks. Destroys user's item.",
		priority: 3,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Mat Block", target);
		},
		stallingMove: true,
		sideCondition: 'greatestachievement',
		onTry(source) {
			const item = source.takeItem();
			if (item) {
				this.add('-enditem', source, item.name, '[from] move: Greatest Achievement', `[of] ${source}`);
			}
		},
		condition: {
			duration: 1,
			onSideStart(target, source) {
				this.add('-singleturn', source, 'Greatest Achievement');
			},
			onTryHitPriority: 3,
			onTryHit(target, source, move) {
				if (!move.flags['protect']) {
					if (['gmaxoneblow', 'gmaxrapidflow'].includes(move.id)) return;
					if (move.isZ || move.isMax) target.getMoveHitData(move).bypassProtect = true;
					return;
				}
				if (move && (move.target === 'self' || move.category === 'Status')) return;
				this.add('-activate', target, 'move: Greatest Achievement', move.name);
				const lockedmove = source.getVolatile('lockedmove');
				if (lockedmove) {
					// Outrage counter is reset
					if (source.volatiles['lockedmove'].duration === 2) {
						delete source.volatiles['lockedmove'];
					}
				}
				return this.NOT_FAIL;
			},
		},
		target: "allySide",
	},
	walkthedog: {
		name: "Walk the Dog",
		type: "Ground",
		category: "Physical",
		basePower: 40,
		basePowerCallback(pokemon, target, move) {
			if (pokemon.volatiles['bigbutton']) return move.basePower * 2;
			return move.basePower;
		},
		accuracy: 100,
		pp: 10,
		desc: "User switches out. Doubled damage if user is Big.",
		shortDesc: "User switches out. Doubled damage if user is Big.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		selfSwitch: true,
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "U-Turn", target);
		},
		target: "normal",
	},
	loneshot: {
		name: "Lone Shot",
		type: "Ground",
		category: "Physical",
		basePower: 100,
		accuracy: 100,
		pp: 10,
		desc: "Supereffective against Silly.",
		shortDesc: "Supereffective against Silly.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Focus Blast", target);
		},
		onEffectiveness(typeMod, target, type) {
			if (type === 'Silly') return 1;
		},
		target: "normal",
	},
	hurricane: {
		inherit: true,
		desc: "Can't miss in Rain.",
		shortDesc: "Can't miss in Rain.",
		accuracy: 80,
		flags: { protect: 1, mirror: 1, distance: 1, wind: 1, metronome: 1 },
		m: { disaster: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'raindance':
			case 'primordialsea':
				move.accuracy = true;
				break;
			case 'sunnyday':
			case 'desolateland':
			case 'acidrain':
				move.accuracy = 50;
				break;
			}
		},
	},
	magnitude: {
		inherit: true,
		shortDesc: "Rolls a d20 for damage.",
		onModifyMove(move, pokemon) {
			const i = this.random(1, 21);
			const a = (i === 8 || i === 18) ? 'an' : 'a';
			this.add('-message', `${pokemon.name} rolled ${a} ${i}!`);

			let basePower = (Math.sqrt(i) ** 3) * 2;
			if (i > 10) basePower += 10;
			move.basePower = basePower;

			if (i === 1) this.boost({ spe: -1 }, pokemon, pokemon);
			if (i === 20) move.willCrit = true;
		},
		onUseMoveMessage: undefined,
	},

	// slate 12
	lightningstrike: {
		name: "Lightning Strike",
		type: "Electric",
		category: "Physical",
		basePower: 90,
		basePowerCallback(pokemon, target, move) {
			if (target.newlySwitched || this.queue.willMove(target)) {
				this.debug('Payback NOT boosted');
				return move.basePower;
			}
			this.debug('Payback damage boost');
			return 120;
		},
		accuracy: 100,
		pp: 10,
		desc: "120 BP if the user moves after the target.",
		shortDesc: "120 BP if the user moves after the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Volt Tackle", target);
		},
		target: "normal",
	},
	ephemeralprism: {
		name: "Ephemeral Prism",
		type: "Stellar",
		category: "Special",
		basePower: 105,
		accuracy: true,
		pp: 15,
		desc: "This move's typing matches the type of the move the user used previously.",
		shortDesc: "Type changes to the user's last move.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Tera Starstorm", target);
		},
		onModifyMove(move, pokemon) {
			if (pokemon.lastMove) move.type = pokemon.lastMove.type;
		},
		target: "normal",
	},
	twoguysonthemoon: {
		name: "Two guys on the moon",
		type: "Rock",
		category: "Physical",
		basePower: 85,
		accuracy: 100,
		pp: 15,
		shortDesc: "On KO: adds 'dead' to the target's name. 1/256 miss.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rock Wrecker", target);
		},
		onTry(source, target) {
			if (this.randomChance(255, 256)) return;
			this.add('-miss', target, source);
			this.hint("In Gen 1, moves with 100% accuracy can still miss 1/256 of the time.");
			return null;
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (!target || target.fainted || target.hp <= 0) {
				if (!target.set.name.endsWith(" (dead)")) {
					target.set.name += " (dead)";
				}
			}
		},
		target: "normal",
	},
	releasethebees: {
		name: "Release the Bees",
		type: "Bug",
		category: "Special",
		basePower: 90,
		accuracy: 100,
		pp: 10,
		shortDesc: "Effect depends on turn count.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Attack Order", target);
		},
		onAfterHit(target, source, move) {
			switch (this.turn % 5) {
			case 1:
				if (target.hasType('Bug')) return;
				if (!target.addType('Bug')) return;
				this.add('-start', target, 'typeadd', 'Bug', '[from] move: Release the Bees');
				break;
			case 2:
				target.trySetStatus('psn', source);
				break;
			case 3:
				this.actions.useMove('infestation', source);
				break;
			case 4:
				target.addVolatile('releasethebees');
				break;
			default:
				this.actions.useMove('echoedvoice', target, { target });
				break;
			}
		},
		condition: {
			duration: 1,
			onEnd(pokemon) {
				pokemon.forceSwitchFlag = true;
			},
		},
		target: "normal",
	},
	blueshell: {
		name: "Blue Shell",
		type: "Silly",
		category: "Physical",
		basePower: 150,
		accuracy: 100,
		pp: 5,
		desc: "Can only be used if your opponent is winning (they have less mons fainted than you). This move cannot be used twice in a row.",
		shortDesc: "User must have more fainted mons. Can't use twice.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, cantusetwice: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Fling", target);
			this.add('-anim', target, "Explosion", target);
		},
		onTry(source) {
			if (source.side.totalFainted > source.side.foe.totalFainted) {
				return;
			}
			this.attrLastMove('[still]');
			this.add('-fail', source, 'move: Blue Shell');
			this.hint("This move can only be used if you have more fainted mons than the opponent.");
			return null;
		},
		target: "normal",
	},
	krowzone: {
		name: "Krow Zone",
		type: "Dark",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 5,
		shortDesc: "Sets Krow Zone for (tokens - 3) turns.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Rain Dance", target);
		},
		onTry(source, target, move) {
			if (source.side.sideConditions['fishingTokens']?.count < 3) return false;
			(move as any).krowZoneDuration = 
				source.side.sideConditions['fishingTokens'] ?
					source.side.sideConditions['fishingTokens'].count - 3 :
					-3;
			(source.side as any).removeFishingTokens(source.side.sideConditions['fishingTokens']?.count);
		},
		sideCondition: 'krowzone',
		condition: {
			durationCallback(targetSide, source, effect) {
				return (effect as any)?.krowZoneDuration ?? 1;
			},
			onSideStart(targetSide) {
				this.add('-sidestart', targetSide, 'Krow Zone');
			},
			onResidualOrder: 5,
			onResidualSubOrder: 1,
			onResidual(pokemon) {
				this.damage(pokemon.baseMaxhp / 8, pokemon);
			},
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 8,
			onSideEnd(targetSide) {
				this.add('-sideend', targetSide, 'Krow Zone');
			},
		},
		target: "foeSide",
	},
	paraboliccharge: {
		inherit: true,
		basePower: 75,
	},
	bigbuckler: {
		name: "Big Buckler",
		type: "Fairy",
		category: "Physical",
		basePower: 85,
		accuracy: 100,
		pp: 10,
		desc: "Lowers the target's Defense by 1 stage if they are Big, lower their Attack by 1 stage if not.",
		shortDesc: "Target's Def -1 if Big, Atk -1 if not.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Spirit Break", target);
		},
		onAfterHit(target, source, move) {
			if (target.volatiles['bigbutton']) this.boost({ def: -1 }, target, source, move);
			else this.boost({ atk: -1 }, target, source, move);
		},
		target: "normal",
	},
	sourshot: {
		name: "Sour Shot",
		type: "Lemon",
		category: "Physical",
		basePower: 85,
		accuracy: 90,
		pp: 15,
		desc: "If Acid Rain is active, this move never misses and always crits.",
		shortDesc: "Acid Rain: never misses, always crits.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Snipe Shot", target);
		},
		onModifyMove(move, pokemon, target) {
			if (pokemon?.effectiveWeather() === 'acidrain') {
				move.accuracy = true;
				move.willCrit = true;
			}
		},
		target: "normal",
	},
	ohmyroooodwaaaaaaaaaanisfokifnouh: {
		name: "OH MY ROOOOD WAAAAAAAAAANISFOKIFNOUH",
		type: "Water",
		category: "Physical",
		basePower: 150,
		accuracy: 100,
		pp: 1,
		desc: "User faints. Removes hazards from the user's side.",
		shortDesc: "User faints. Removes hazards from the user's side.",
		priority: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		selfdestruct: 'always',
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Wave Crash", target);
		},
		onHit(target, source, move) {
			if (!move.hasSheerForce) {
				const sideConditions = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'gmaxsteelsurge', 'fertilesoil'];
				for (const condition of sideConditions) {
					if (source.side.removeSideCondition(condition)) {
						this.add('-sideend', source.side, this.effect.name,
							'[from] move: OH MY ROOOOD WAAAAAAAAAANISFOKIFNOUH', `[of] ${source}`);
					}
				}
			}
		},
		target: "normal",
	},
	miniorshower: {
		name: "Minior Shower",
		type: "Stellar",
		category: "Special",
		basePower: 110,
		accuracy: 100,
		pp: 10,
		shortDesc: "Minior: changes to Core, type of user's secondary type. Phys if Atk > SpA.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Meteor Beam", target);
		},
		onTry(source) {
			if (source.species.baseSpecies === 'Minior-Meteor') {
				return;
			}
			this.attrLastMove('[still]');
			this.add('-fail', source, 'move: Minior Shower');
			this.hint("Only a Pokemon whose base form is Minior can use this move.");
			return null;
		},
		onModifyMove(move, pokemon) {
			if (pokemon.getStat('atk', false, true) > pokemon.getStat('spa', false, true)) move.category = 'Physical';
		},
		onModifyType(move, pokemon) {
			if (pokemon.species.baseSpecies !== 'Minior-Meteor' || pokemon.transformed) return;
			switch (pokemon.set.teraType) {
			case 'Fire':
				pokemon.formeChange('Minior');
				move.type = pokemon.set.teraType;
				break;
			case 'Ground':
				pokemon.formeChange('Minior-Orange');
				move.type = pokemon.set.teraType;
				break;
			case 'Lemon':
				pokemon.formeChange('Minior-Yellow');
				move.type = pokemon.set.teraType;
				break;
			case 'Silly':
				pokemon.formeChange('Minior-Green');
				move.type = pokemon.set.teraType;
				break;
			case 'Flying':
				pokemon.formeChange('Minior-Blue');
				move.type = pokemon.set.teraType;
				break;
			case 'Water':
				pokemon.formeChange('Minior-Indigo');
				move.type = pokemon.set.teraType;
				break;
			case 'Ghost':
				pokemon.formeChange('Minior-Violet');
				move.type = pokemon.set.teraType;
				break;
			default:
				move.type = 'Stellar';
			}
		},
		target: "normal",
	},
	drippyblade: {
		name: "Drippy Blade",
		type: "Water",
		category: "Special",
		overrideDefensiveStat: 'def',
		basePower: 120,
		accuracy: 100,
		pp: 5,
		shortDesc: "Costs 2 tokens unless Kanon-Blue-Sea. Hits Def.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, slicing: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Aqua Cutter", target);
		},
		onTry(source) {
			if (source.species.id !== 'kanonbluesea') (source.side as any).removeFishingTokens(2);
		},
		target: "normal",
	},
	ashflick: {
		name: "Ash Flick",
		type: "Fire",
		category: "Physical",
		basePower: 65,
		accuracy: 100,
		pp: 10,
		desc: "50% chance to burn the target.",
		shortDesc: "50% chance to burn the target.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, defrost: 1, bullet: 1, reflectable: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Lava Plume", target);
		},
		secondary: {
			chance: 50,
			status: 'brn',
		},
		target: "normal",
	},
	flush: {
		name: "Flush",
		type: "Water",
		category: "Special",
		basePower: 90,
		accuracy: true,
		pp: 10,
		desc: "Opponent takes hazard damage as if it had just switched into the field.",
		shortDesc: "Target is affected by hazards.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Whirlpool", target);
		},
		onAfterHit(target, source) {
			const targetSide = source.side.foe;
			if (targetSide.getSideCondition('stealthrock')) {
				if (target.hasItem('heavydutyboots') || target.hasAbility('divininghorn')) return;
				const typeMod = this.clampIntRange(target.runEffectiveness(this.dex.getActiveMove('stealthrock')), -6, 6);
				this.damage(target.maxhp * 2 ** typeMod / 8);
				this.add('-message', `Pointed stones dug into ${target.name}!`);
			}
			if (targetSide.getSideCondition('spikes')) {
				if (!target.isGrounded() || target.hasAbility('divininghorn')) return;
				if (target.hasItem('heavydutyboots')) return;
				const damageAmounts = [0, 3, 4, 6];
				this.damage(damageAmounts[this.effectState.layers] * target.maxhp / 24);
				this.add('-message', `${target.name} was hurt by the spikes!`);
			}
			if (targetSide.getSideCondition('toxicspikes')) {
				if (!target.isGrounded() || target.hasAbility('divininghorn')) return;
				if (target.hasType('Poison')) {
					this.add('-sideend', target.side, 'move: Toxic Spikes', `[of] ${target}`);
					target.side.removeSideCondition('toxicspikes');
				} else if (target.hasType('Steel') || target.hasItem('heavydutyboots')) {
					// do nothing
				} else if (this.effectState.layers >= 2) {
					target.trySetStatus('tox', source);
				} else {
					target.trySetStatus('psn', source);
				}
			}
			if (targetSide.getSideCondition('stickyweb')) {
				if (!target.isGrounded() || target.hasItem('heavydutyboots') || target.hasAbility('divininghorn')) return;
				this.add('-activate', target, 'move: Sticky Web');
				this.boost({ spe: -1 }, target, source, this.dex.getActiveMove('stickyweb'));
			}
			if (targetSide.getSideCondition('fertilesoil')) {
				if (target.hasType('Grass') || target.hasItem('heavydutyboots') || target.hasAbility('divininghorn')) return;
				if (target.adjacentFoes().length === 0) return;
				const seedSource = this.sample(target.adjacentFoes());
				target.addVolatile('leechseed', seedSource);
				target.side.removeSideCondition('fertilesoil');
				this.add('-sideend', target.side, 'move: Fertile Soil', `[of] ${target}`);
			}
		},
		target: "normal",
	},
	advertising: {
		name: "Advertising",
		type: "Electric",
		category: "Special",
		basePower: 25,
		accuracy: 100,
		pp: 10,
		desc: "Hits 3-5 times. If there's 5 or more Fishing Tokens on the user's side, hits 3 times.",
		shortDesc: "Hits 3-5 times. 5+ tokens: 3 times.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		multihit: [3, 5],
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Electro Ball", target);
		},
		onModifyMove(move, pokemon) {
			if (pokemon.side.sideConditions['fishingTokens']?.count >= 5) move.multihit = 3;
		},
		target: "normal",
	},
	killtoken: {
		name: "Kill Token",
		type: "Dark",
		category: "Physical",
		basePower: 25,
		basePowerCallback(pokemon, target, move) {
			return Math.min(250, 25 + 25 * pokemon.side.sideConditions['fishingTokens']?.count);
		},
		accuracy: 100,
		pp: 5,
		desc: "Requires 3 Fishing Tokens to use. +25 BP per token. Consumes 3 Fishing Tokens after moving. (Caps at 250).",
		shortDesc: "Spends 3 tokens. +25 BP per token, max 250 BP.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Malicious Moonsault", target);
		},
		onTry(source) {
			return source.side.sideConditions['fishingTokens']?.count >= 3;
		},
		onAfterHit(target, source) {
			(source.side as any).removeFishingTokens(3);
		},
		target: "normal",
	},
	yggdrasiljusticestrike: {
		name: "Yggdrasil Justice Strike",
		type: "Dragon",
		category: "Physical",
		basePower: 150,
		accuracy: true,
		pp: 1,
		desc: "User heals 100% HP if 6 Diamond Hand members.",
		shortDesc: "User heals 100% HP if 6 Diamond Hand members.",
		priority: 0,
		flags: {},
		isZ: "everhliumz",
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Clangorous Soulblaze", target);
		},
		self: {
			onHit(source) {
				const diamondHand = source.side.pokemon.filter(p => p !== source && p.baseSpecies.m.diamondHand);
				if (diamondHand.length === 5) this.heal(source.baseMaxhp);
			},
		},
		target: "normal",
	},

	// silly shit
	attract: {
		inherit: true,
		type: "Silly",
	},
	bind: {
		inherit: true,
		type: "Silly",
	},
	confide: {
		inherit: true,
		type: "Silly",
	},
	confuseray: {
		inherit: true,
		type: "Silly",
	},
	constrict: {
		inherit: true,
		type: "Silly",
	},
	doubleslap: {
		inherit: true,
		type: "Silly",
	},
	faketears: {
		inherit: true,
		type: "Silly",
	},
	flatter: {
		inherit: true,
		type: "Silly",
	},
	growl: {
		inherit: true,
		type: "Silly",
	},
	harden: {
		inherit: true,
		type: "Silly",
	},
	healblock: {
		inherit: true,
		type: "Silly",
	},
	lick: {
		inherit: true,
		type: "Silly",
	},
	lovelykiss: {
		inherit: true,
		type: "Silly",
	},
	milkdrink: {
		inherit: true,
		type: "Silly",
	},
	mindreader: {
		inherit: true,
		type: "Silly",
	},
	pounce: {
		inherit: true,
		type: "Silly",
	},
	rocksmash: {
		inherit: true,
		type: "Silly",
	},
	roleplay: {
		inherit: true,
		type: "Silly",
	},
	skittersmack: {
		inherit: true,
		type: "Silly",
	},
	sleeptalk: {
		inherit: true,
		type: "Silly",
	},
	smackdown: {
		inherit: true,
		type: "Silly",
	},
	snarl: {
		inherit: true,
		type: "Silly",
	},
	submission: {
		inherit: true,
		type: "Silly",
	},
	swagger: {
		inherit: true,
		type: "Silly",
	},
	swallow: {
		inherit: true,
		type: "Silly",
	},
	sweetkiss: {
		inherit: true,
		type: "Silly",
	},
	tickle: {
		inherit: true,
		type: "Silly",
	},
	topsyturvy: {
		inherit: true,
		type: "Silly",
	},

	// disaster shit
	rockslide: {
		inherit: true,
		m: { disaster: 1 },
	},
	earthquake: {
		inherit: true,
		m: { disaster: 1 },
	},
	muddywater: {
		inherit: true,
		m: { disaster: 1 },
	},
	surf: {
		inherit: true,
		m: { disaster: 1 },
	},
	thunder: {
		inherit: true,
		m: { disaster: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'raindance':
			case 'primordialsea':
				move.accuracy = true;
				break;
			case 'sunnyday':
			case 'desolateland':
			case 'acidrain':
				move.accuracy = 50;
				break;
			}
		},
	},
	blizzard: {
		inherit: true,
		m: { disaster: 1 },
		onModifyMove(move, pokemon, target) {
			switch (target?.effectiveWeather()) {
			case 'hail':
			case 'snow':
				move.accuracy = true;
				break;
			case 'acidrain':
				move.accuracy = 50;
				break;
			}
		},
	},
	dracometeor: {
		inherit: true,
		m: { disaster: 1 },
	},
	heatwave: {
		inherit: true,
		m: { disaster: 1 },
	},
	inferno: {
		inherit: true,
		m: { disaster: 1 },
	},
	eruption: {
		inherit: true,
		m: { disaster: 1 },
	},
	avalanche: {
		inherit: true,
		m: { disaster: 1 },
	},
	whirlwind: {
		inherit: true,
		m: { disaster: 1 },
	},
	bleakwindstorm: {
		inherit: true,
		m: { disaster: 1 },
	},
	sandsearstorm: {
		inherit: true,
		m: { disaster: 1 },
	},
	wildboltstorm: {
		inherit: true,
		m: { disaster: 1 },
	},
	lavaplume: {
		inherit: true,
		m: { disaster: 1 },
	},
	twister: {
		inherit: true,
		m: { disaster: 1 },
	},
	magmastorm: {
		inherit: true,
		m: { disaster: 1 },
	},

	// foot shit
	axekick: {
		inherit: true,
		m: { foot: 1 },
	},
	blazekick: {
		inherit: true,
		m: { foot: 1 },
	},
	doublekick: {
		inherit: true,
		m: { foot: 1 },
	},
	highjumpkick: {
		inherit: true,
		m: { foot: 1 },
	},
	jumpkick: {
		inherit: true,
		m: { foot: 1 },
	},
	megakick: {
		inherit: true,
		m: { foot: 1 },
	},
	pyroball: {
		inherit: true,
		m: { foot: 1 },
	},
	stomp: {
		inherit: true,
		m: { foot: 1 },
	},
	stompingtantrum: {
		inherit: true,
		m: { foot: 1 },
	},
	thunderouskick: {
		inherit: true,
		m: { foot: 1 },
	},
	triplekick: {
		inherit: true,
		m: { foot: 1 },
	},
	tropkick: {
		inherit: true,
		m: { foot: 1 },
	},
	rollingkick: {
		inherit: true,
		m: { foot: 1 },
	},
	lowsweep: {
		inherit: true,
		m: { foot: 1 },
	},
	tripleaxel: {
		inherit: true,
		m: { foot: 1 },
	},

	// fake moves
	abomacarespikes: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Aboma Care Spikes",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1, nosketch: 1 },
		sideCondition: 'abomacarespikes',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Aboma Care Spikes', '[silent]');
			},
			onEntryHazard(pokemon) {
				this.heal(pokemon.maxhp / 4);
				pokemon.side.removeSideCondition('abomacarespikes');
				this.add('-sideend', pokemon.side, 'move: Aboma Care Spikes', `[of] ${pokemon}`, '[silent]');
			},
		},
		target: "allySide",
		type: "Grass",
		zMove: { boost: { def: 1 } },
		contestType: "Clever",
	},
	madnesscounter: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Madness Counter",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1, nosketch: 1 },
		sideCondition: 'madnesscounter',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Madness Counter');
			},
			onEntryHazard(pokemon) {
				if (pokemon.baseSpecies.m.diamondHand) {
					if (pokemon.hasAbility('stillwater')) (pokemon.side as any).addFishingTokens(3);
					const bestStat = pokemon.getBestStat(true, true);
					this.boost({ [bestStat]: 1 }, pokemon);
					pokemon.side.removeSideCondition('madnesscounter');
					this.add('-sideend', pokemon.side, 'move: Madness Counter', `of ${pokemon}`);
				}
			},
		},
		target: "allySide",
		type: "Psychic",
		zMove: { boost: { def: 1 } },
		contestType: "Clever",
	},
	clownnose: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Clown Nose",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1, nosketch: 1 },
		volatileStatus: 'clownnose',
		condition: {
			onStart(pokemon) {
				this.add('-message', `${pokemon.name} grew a clown nose!`);
				this.add('-start', pokemon, 'Clown Nose', '[silent]');
			},
		},
		target: "normal",
		type: "Silly",
	},
	fish: {
		name: "Fish",
		type: "Water",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 1,
		shortDesc: "Designates Fish Pokemon",
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "", target);
		},
		target: "normal",
	},
	diamondhand: {
		name: "Diamond Hand",
		type: "Normal",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 1,
		shortDesc: "Designates Diamond Hand Pokemon",
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "", target);
		},
		target: "normal",
	},
	hoenn: {
		name: "Hoenn",
		type: "Dragon",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 1,
		shortDesc: "Designates Hoenn Pokemon",
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "", target);
		},
		target: "normal",
	},
	trans: {
		name: "Trans",
		type: "Normal",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 1,
		shortDesc: "Designates Trans Pokemon",
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "", target);
		},
		target: "normal",
	},
	insanity: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Insanity",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1, nosketch: 1 },
		volatileStatus: 'insanity',
		condition: {
			onStart(pokemon) {
				this.add('-start', pokemon, 'Insanity', '[silent]');
			},
			onAfterMove(source, target, move) {
				if (move.category !== 'Status') this.actions.useMove('chaospotion', source);
			},
		},
		target: "normal",
		type: "Silly",
	},
	bird: {
		name: "Bird",
		type: "Normal",
		category: "Status",
		basePower: 0,
		accuracy: true,
		pp: 1,
		shortDesc: "Designates Bird Pokemon",
		priority: 0,
		flags: {},
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "", target);
		},
		target: "normal",
	},
	honk: {
		name: "Honk",
		type: "Silly",
		category: "Special",
		basePower: 60,
		accuracy: 100,
		pp: 1,
		shortDesc: "No additional effect.",
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, sound: 1, nosketch: 1 },
		onPrepareHit(target, pokemon, move) {
			this.attrLastMove('[still]');
			this.add('-anim', pokemon, "Bug Buzz", target);
		},
		target: "normal",
	},
	transspikes: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Trans Spikes",
		pp: 20,
		priority: 0,
		flags: { reflectable: 1, nonsky: 1, metronome: 1, mustpressure: 1, nosketch: 1 },
		sideCondition: 'abomacarespikes',
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Trans Spikes', '[silent]');
			},
			onEntryHazard(pokemon) {
				if (pokemon.species.m.trans) this.boost({ spe: 1 }, pokemon, pokemon);
				pokemon.side.removeSideCondition('transspikes');
				this.add('-sideend', pokemon.side, 'move: Trans Spikes', `[of] ${pokemon}`, '[silent]');
			},
		},
		target: "allySide",
		type: "Fairy",
		zMove: { boost: { def: 1 } },
		contestType: "Clever",
	},

	// vanilla moves
	naturepower: {
		inherit: true,
		onTryHit(target, pokemon) {
			let move = 'triattack';
			if (this.field.isTerrain('electricterrain')) {
				move = 'thunderbolt';
			} else if (this.field.isTerrain('grassyterrain')) {
				move = 'energyball';
			} else if (this.field.isTerrain('mistyterrain')) {
				move = 'moonblast';
			} else if (this.field.isTerrain('psychicterrain')) {
				move = 'psychic';
			} else if (this.field.isTerrain('fishingterrain')) {
				move = 'fishingminigame';
			} else if (this.field.isTerrain('frigidterrain')) {
				move = 'icebeam';
			}
			this.actions.useMove(move, pokemon, { target });
			return null;
		},
	},
	secretpower: {
		inherit: true,
		onModifyMove(move, pokemon) {
			if (this.field.isTerrain('')) return;
			move.secondaries = [];
			if (this.field.isTerrain('electricterrain')) {
				move.secondaries.push({
					chance: 30,
					status: 'par',
				});
			} else if (this.field.isTerrain('grassyterrain')) {
				move.secondaries.push({
					chance: 30,
					status: 'slp',
				});
			} else if (this.field.isTerrain('mistyterrain')) {
				move.secondaries.push({
					chance: 30,
					boosts: {
						spa: -1,
					},
				});
			} else if (this.field.isTerrain('psychicterrain')) {
				move.secondaries.push({
					chance: 30,
					boosts: {
						spe: -1,
					},
				});
			} else if (this.field.isTerrain('fishingterrain')) {
				move.secondaries.push({
					chance: 100,
					onHit(target, source) {
						(source.side as any).addFishingTokens(1);
					},
				});
			} else if (this.field.isTerrain('frigidterrain')) {
				move.secondaries.push({
					chance: 30,
					status: 'frz',
				});
			}
		},
	},
	terrainpulse: {
		inherit: true,
		onModifyType(move, pokemon) {
			if (!pokemon.isGrounded()) return;
			switch (this.field.terrain) {
			case 'electricterrain':
				move.type = 'Electric';
				break;
			case 'grassyterrain':
				move.type = 'Grass';
				break;
			case 'mistyterrain':
				move.type = 'Fairy';
				break;
			case 'psychicterrain':
				move.type = 'Psychic';
				break;
			case 'fishingterrain':
				move.type = 'Water';
				break;
			case 'frigidterrain':
				move.type = 'Ice';
				break;
			}
		},
	},
	firepledge: {
		inherit: true,
		desc: "Sets Rainbow if Fishing Terrain is active.",
		shortDesc: "Sets Rainbow if Fishing Terrain is active.",
		onModifyMove(move) {
			if (this.field.isTerrain('fishingterrain')) move.sideCondition = 'waterpledge';
		},
	},
	grasspledge: {
		inherit: true,
		desc: "Sets Swamp if Fishing Terrain is active.",
		shortDesc: "Sets Swamp if Fishing Terrain is active.",
		onModifyMove(move) {
			if (this.field.isTerrain('fishingterrain')) move.sideCondition = 'grasspledge';
		},
	},
	skydrop: {
		inherit: true,
		onTry(source, target) {
			return !target.fainted && !target.volatiles['bigbutton'];
		},
	},
	blazingtorque: {
		inherit: true,
		isNonstandard: null,
	},
	wickedtorque: {
		inherit: true,
		isNonstandard: null,
	},
	combattorque: {
		inherit: true,
		isNonstandard: null,
	},
	noxioustorque: {
		inherit: true,
		isNonstandard: null,
	},
	magicaltorque: {
		inherit: true,
		isNonstandard: null,
	},
	gmaxcuddle: {
		inherit: true,
		isNonstandard: null,
	},
	weatherball: {
		inherit: true,
		onModifyType(move, pokemon) {
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.type = 'Fire';
				break;
			case 'raindance':
			case 'primordialsea':
				move.type = 'Water';
				break;
			case 'sandstorm':
				move.type = 'Rock';
				break;
			case 'hail':
			case 'snow':
				move.type = 'Ice';
				break;
			case 'graveyard':
				move.type = 'Ghost';
				break;
			case 'acidrain':
				move.type = 'Lemon';
				break;
			}
		},
		onModifyMove(move, pokemon) {
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				move.basePower *= 2;
				break;
			case 'raindance':
			case 'primordialsea':
				move.basePower *= 2;
				break;
			case 'sandstorm':
				move.basePower *= 2;
				break;
			case 'hail':
			case 'snow':
				move.basePower *= 2;
				break;
			case 'graveyard':
				move.basePower *= 2;
				break;
			case 'acidrain':
				move.basePower *= 2;
				break;
			}
			this.debug(`BP: ${move.basePower}`);
		},
	},
	morningsun: {
		inherit: true,
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				factor = 0.667;
				break;
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'hail':
			case 'snow':
			case 'graveyard':
			case 'acidrain':
				factor = 0.25;
				break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) {
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
	},
	synthesis: {
		inherit: true,
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
				factor = 0.667;
				break;
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'hail':
			case 'snow':
			case 'graveyard':
			case 'acidrain':
				factor = 0.25;
				break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) {
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
	},
	moonlight: {
		inherit: true,
		onHit(pokemon) {
			let factor = 0.5;
			switch (pokemon.effectiveWeather()) {
			case 'sunnyday':
			case 'desolateland':
			case 'graveyard':
				factor = 0.667;
				break;
			case 'raindance':
			case 'primordialsea':
			case 'sandstorm':
			case 'hail':
			case 'snow':
			case 'acidrain':
				factor = 0.25;
				break;
			}
			const success = !!this.heal(this.modify(pokemon.maxhp, factor));
			if (!success) {
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
	},
	stockpile: {
		inherit: true,
		condition: {
			noCopy: true,
			onStart(target, source, effect) {
				this.effectState.layers = 1;
				this.effectState.def = 0;
				this.effectState.spd = 0;
				this.add('-start', target, 'stockpile' + this.effectState.layers);
				if (effect.id === 'fisheater') return;
				const [curDef, curSpD] = [target.boosts.def, target.boosts.spd];
				this.boost({ def: 1, spd: 1 }, target, target);
				if (curDef !== target.boosts.def) this.effectState.def--;
				if (curSpD !== target.boosts.spd) this.effectState.spd--;
			},
			onRestart(target, source, effect) {
				if (this.effectState.layers >= 3) return false;
				this.effectState.layers++;
				this.add('-start', target, 'stockpile' + this.effectState.layers);
				if (effect.id === 'fisheater') return;
				const curDef = target.boosts.def;
				const curSpD = target.boosts.spd;
				this.boost({ def: 1, spd: 1 }, target, target);
				if (curDef !== target.boosts.def) this.effectState.def--;
				if (curSpD !== target.boosts.spd) this.effectState.spd--;
			},
			onEnd(target) {
				if (this.effectState.def || this.effectState.spd) {
					const boosts: SparseBoostsTable = {};
					if (this.effectState.def) boosts.def = this.effectState.def;
					if (this.effectState.spd) boosts.spd = this.effectState.spd;
					this.boost(boosts, target, target);
				}
				this.add('-end', target, 'Stockpile');
				if (this.effectState.def !== this.effectState.layers * -1 || this.effectState.spd !== this.effectState.layers * -1) {
					this.hint("In Gen 7, Stockpile keeps track of how many times it successfully altered each stat individually.");
				}
			},
		},
	},
	solarbeam: {
		inherit: true,
		onBasePower(basePower, pokemon, target) {
			const weakWeathers = ['raindance', 'primordialsea', 'sandstorm', 'hail', 'snow', 'acidrain'];
			if (weakWeathers.includes(pokemon.effectiveWeather())) {
				this.debug('weakened by weather');
				return this.chainModify(0.5);
			}
		},
	},
	solarblade: {
		inherit: true,
		onBasePower(basePower, pokemon, target) {
			const weakWeathers = ['raindance', 'primordialsea', 'sandstorm', 'hail', 'snow', 'acidrain'];
			if (weakWeathers.includes(pokemon.effectiveWeather())) {
				this.debug('weakened by weather');
				return this.chainModify(0.5);
			}
		},
	},
	lightofruin: {
		inherit: true,
		isNonstandard: null,
	},
	baddybad: {
		inherit: true,
		isNonstandard: null,
	},
	fling: {
		inherit: true,
		onModifyPriority(prio, source, target, move) {
			if (flingEffects[move.id].priority) return flingEffects[move.id].priority;
		},
		onPrepareHit(target, source, move) {
			if (source.ignoringItem()) return false;
			const item = source.getItem();
			if (!this.singleEvent('TakeItem', item, source.itemState, source, source, move, item)) return false;
			if (!item.fling) return false;

			move.basePower = item.fling.basePower;
			if (flingEffects[move.id]) {
				// @ts-expect-error property assignment
				for (const [part, value] of flingEffects[move.id]) {
					// @ts-expect-error property assignment
					move[part] = value;
				};
			}

			this.debug(`BP: ${move.basePower}`);
			if (item.isBerry) {
				move.onHit = function (foe) {
					if (this.singleEvent('Eat', item, null, foe, null, null)) {
						this.runEvent('EatItem', foe, null, null, item);
						if (item.id === 'leppaberry') foe.staleness = 'external';
					}
					if (item.onEat) foe.ateBerry = true;
				};
			} else if (item.fling.effect) {
				move.onHit = item.fling.effect;
			} else {
				if (!move.secondaries) {
					move.secondaries = [];
					if (item.fling.status) {
						move.secondaries.push({ status: item.fling.status });
					} else if (item.fling.volatileStatus) {
						move.secondaries.push({ volatileStatus: item.fling.volatileStatus });
					}
				}
			}
			source.addVolatile('fling');
		},
	},
	gravity: {
		inherit: true,
		condition: {
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasAbility('persistent')) {
					this.add('-activate', source, 'ability: Persistent', '[move] Gravity');
					return 7;
				}
				if (source?.hasItem('spacejamdvd')) {
					this.add('-message', `${source.name} is ballin!`);
					return 8;
				}
				return 5;
			},
			onFieldStart(target, source) {
				if (source?.hasAbility('persistent')) {
					this.add('-fieldstart', 'move: Gravity', '[persistent]');
				} else {
					this.add('-fieldstart', 'move: Gravity');
				}
				for (const pokemon of this.getAllActive()) {
					let applies = false;
					if (pokemon.removeVolatile('bounce') || pokemon.removeVolatile('fly')) {
						applies = true;
						this.queue.cancelMove(pokemon);
						pokemon.removeVolatile('twoturnmove');
					}
					if (pokemon.volatiles['skydrop']) {
						applies = true;
						this.queue.cancelMove(pokemon);

						if (pokemon.volatiles['skydrop'].source) {
							this.add('-end', pokemon.volatiles['twoturnmove'].source, 'Sky Drop', '[interrupt]');
						}
						pokemon.removeVolatile('skydrop');
						pokemon.removeVolatile('twoturnmove');
					}
					if (pokemon.volatiles['magnetrise']) {
						applies = true;
						delete pokemon.volatiles['magnetrise'];
					}
					if (pokemon.volatiles['telekinesis']) {
						applies = true;
						delete pokemon.volatiles['telekinesis'];
					}
					if (applies) this.add('-activate', pokemon, 'move: Gravity');
				}
			},
			onModifyAccuracy(accuracy) {
				if (typeof accuracy !== 'number') return;
				return this.chainModify([6840, 4096]);
			},
			onDisableMove(pokemon) {
				for (const moveSlot of pokemon.moveSlots) {
					if (this.dex.moves.get(moveSlot.id).flags['gravity']) {
						pokemon.disableMove(moveSlot.id);
					}
				}
			},
			// groundedness implemented in battle.engine.js:BattlePokemon#isGrounded
			onBeforeMovePriority: 6,
			onBeforeMove(pokemon, target, move) {
				if (move.flags['gravity'] && !move.isZ) {
					this.add('cant', pokemon, 'move: Gravity', move);
					return false;
				}
			},
			onModifyMove(move, pokemon, target) {
				if (move.flags['gravity'] && !move.isZ) {
					this.add('cant', pokemon, 'move: Gravity', move);
					return false;
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 2,
			onFieldEnd() {
				this.add('-fieldend', 'move: Gravity');
			},
		},
	},
	magicroom: {
		inherit: true,
		condition: {
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasAbility('persistent')) {
					this.add('-activate', source, 'ability: Persistent', '[move] Magic Room');
					return 7;
				}
				if (source?.hasItem('spacejamdvd')) {
					this.add('-message', `${source.name} is ballin!`);
					return 8;
				}
				return 5;
			},
			onFieldStart(target, source) {
				if (source?.hasAbility('persistent')) {
					this.add('-fieldstart', 'move: Magic Room', `[of] ${source}`, '[persistent]');
				} else {
					this.add('-fieldstart', 'move: Magic Room', `[of] ${source}`);
				}
				for (const mon of this.getAllActive()) {
					this.singleEvent('End', mon.getItem(), mon.itemState, mon);
				}
			},
			onFieldRestart(target, source) {
				this.field.removePseudoWeather('magicroom');
			},
			// Item suppression implemented in Pokemon.ignoringItem() within sim/pokemon.js
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 6,
			onFieldEnd() {
				this.add('-fieldend', 'move: Magic Room', '[of] ' + this.effectState.source);
			},
		},
	},
	wonderroom: {
		inherit: true,
		condition: {
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasAbility('persistent')) {
					this.add('-activate', source, 'ability: Persistent', '[move] Wonder Room');
					return 7;
				}
				if (source?.hasItem('spacejamdvd')) {
					this.add('-message', `${source.name} is ballin!`);
					return 8;
				}
				return 5;
			},
			onModifyMove(move, source, target) {
				// This code is for moves that use defensive stats as the attacking stat; see below for most of the implementation
				if (!move.overrideOffensiveStat) return;
				const statAndBoosts = move.overrideOffensiveStat;
				if (!['def', 'spd'].includes(statAndBoosts)) return;
				move.overrideOffensiveStat = statAndBoosts === 'def' ? 'spd' : 'def';
				this.hint(`${move.name} uses ${statAndBoosts === 'def' ? '' : 'Sp. '}Def boosts when Wonder Room is active.`);
			},
			onFieldStart(field, source) {
				if (source?.hasAbility('persistent')) {
					this.add('-fieldstart', 'move: Wonder Room', `[of] ${source}`, '[persistent]');
				} else {
					this.add('-fieldstart', 'move: Wonder Room', `[of] ${source}`);
				}
			},
			onFieldRestart(target, source) {
				this.field.removePseudoWeather('wonderroom');
			},
			// Swapping defenses partially implemented in sim/pokemon.js:Pokemon#calculateStat and Pokemon#getStat
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 5,
			onFieldEnd() {
				this.add('-fieldend', 'move: Wonder Room');
			},
		},
	},
	reflect: {
		inherit: true,
		condition: {
			duration: 5,
			durationCallback(target, source, effect) {
				if (source?.hasItem('lightclay')) {
					return 8;
				}
				if (source?.hasAbility('timebomb')) {
					return 10;
				}
				return 5;
			},
			onAnyModifyDamage(damage, source, target, move) {
				if (target !== source && this.effectState.target.hasAlly(target) && this.getCategory(move) === 'Physical') {
					if (!target.getMoveHitData(move).crit && !move.infiltrates) {
						this.debug('Reflect weaken');
						if (this.activePerHalf > 1) return this.chainModify([2732, 4096]);
						return this.chainModify(0.5);
					}
				}
			},
			onSideStart(side) {
				this.add('-sidestart', side, 'Reflect');
			},
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 1,
			onSideEnd(side) {
				this.add('-sideend', side, 'Reflect');
			},
		},
	},
	lightscreen: {
		inherit: true,
		condition: {
			duration: 5,
			durationCallback(target, source, effect) {
				if (source?.hasItem('lightclay')) {
					return 8;
				}
				if (source?.hasAbility('timebomb')) {
					return 10;
				}
				return 5;
			},
			onAnyModifyDamage(damage, source, target, move) {
				if (target !== source && this.effectState.target.hasAlly(target) && this.getCategory(move) === 'Special') {
					if (!target.getMoveHitData(move).crit && !move.infiltrates) {
						this.debug('Light Screen weaken');
						if (this.activePerHalf > 1) return this.chainModify([2732, 4096]);
						return this.chainModify(0.5);
					}
				}
			},
			onSideStart(side) {
				this.add('-sidestart', side, 'move: Light Screen');
			},
			onSideResidualOrder: 26,
			onSideResidualSubOrder: 2,
			onSideEnd(side) {
				this.add('-sideend', side, 'move: Light Screen');
			},
		},
	},
	metronome: {
		inherit: true,
		onAfterMove(pokemon) {
			if (pokemon.hp && pokemon.lastMove?.id === 'metronome' && pokemon.item === 'metronome') {
				if (!pokemon.m.metronome) pokemon.m.metronome = 0;
				pokemon.m.metronome++;
			} else pokemon.m.metronome = 0;
		},
	},
	sunnyday: {
		inherit: true,
		weather: undefined,
		onHitField(target, source) {
			if (this.field.isTerrain('fishingterrain')) {
				this.add('-message', 'The fishing terrain blocked out the sun!');
				return false;
			}
			this.field.setWeather('sunnyday');
		},
	},
	stealthrock: {
		inherit: true,
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'move: Stealth Rock');
			},
			onSwitchIn(pokemon) {
				if (pokemon.hasItem('heavydutyboots') || pokemon.hasAbility('divininghorn')) return;
				const typeMod = this.clampIntRange(pokemon.runEffectiveness(this.dex.getActiveMove('stealthrock')), -6, 6);
				this.damage(pokemon.maxhp * (2 ** typeMod) / 8);
			},
		},
	},
	spikes: {
		inherit: true,
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Spikes');
				this.effectState.layers = 1;
			},
			onSideRestart(side) {
				if (this.effectState.layers >= 3) return false;
				this.add('-sidestart', side, 'Spikes');
				this.effectState.layers++;
			},
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots') || pokemon.hasAbility('divininghorn')) return;
				const damageAmounts = [0, 3, 4, 6]; // 1/8, 1/6, 1/4
				this.damage(damageAmounts[this.effectState.layers] * pokemon.maxhp / 24);
			},
		},
	},
	toxicspikes: {
		inherit: true,
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'move: Toxic Spikes');
				this.effectState.layers = 1;
			},
			onSideRestart(side) {
				if (this.effectState.layers >= 2) return false;
				this.add('-sidestart', side, 'move: Toxic Spikes');
				this.effectState.layers++;
			},
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded()) return;
				if (pokemon.hasType('Poison')) {
					this.add('-sideend', pokemon.side, 'move: Toxic Spikes', `[of] ${pokemon}`);
					pokemon.side.removeSideCondition('toxicspikes');
				} else if (pokemon.hasType('Steel') || pokemon.hasItem('heavydutyboots') || pokemon.hasAbility('divininghorn')) {
					// do nothing
				} else if (this.effectState.layers >= 2) {
					pokemon.trySetStatus('tox', pokemon.side.foe.active[0]);
				} else {
					pokemon.trySetStatus('psn', pokemon.side.foe.active[0]);
				}
			},
		},
	},
	stickyweb: {
		inherit: true,
		condition: {
			onSideStart(side) {
				this.add('-sidestart', side, 'move: Sticky Web');
			},
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots') || pokemon.hasAbility('divininghorn')) return;
				this.add('-activate', pokemon, 'move: Sticky Web');
				this.boost({ spe: -1 }, pokemon, pokemon.side.foe.active[0], this.dex.getActiveMove('stickyweb'));
			},
		},
	},
};
