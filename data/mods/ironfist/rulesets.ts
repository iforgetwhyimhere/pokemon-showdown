export const Rulesets: import('../../../sim/dex-formats').ModdedFormatDataTable = {
	speciesclause: {
		inherit: true,
		onValidateTeam(team, format) {
			const speciesTable = new Set<number | string>();
			for (const set of team) {
				const species = this.dex.species.get(set.species);
				if (speciesTable.has(species.num) || speciesTable.has(species.name)) {
					return [`You are limited to one of each Pokémon by Species Clause.`, `(You have more than one ${species.baseSpecies})`];
				}
				if (species.num) speciesTable.add(species.num);
				else speciesTable.add(species.name);
			}
		},
	},
	bigbuttonrule: {
		name: "Big Button Rule",
		effectType: "Rule",
		desc: `Pok&eacute;mon who have turned Big will remain Big when switched out.`,
		onSwitchIn(pokemon) {
			if (pokemon.m.big) {
				pokemon.addVolatile('bigbutton');
			}
		},
		onAfterMove(pokemon, target, move) {
			pokemon.lastMove = move;
		},
	},
	milfrule: {
		name: "MILF Rule",
		effectType: "Rule",
		desc: `Pok&eacute;mon with the ability MILF will add 2 Fishing Tokens at the beginning of the battle.`,
		onBegin() {
			for (const side of this.sides) {
				for (const pokemon of side.pokemon) {
					if (pokemon.set.ability === 'M I L F') (side as any).addFishingTokens(2);
				}
			}
		},
	},
	ohmyrodrule: {
		name: "Ohmyrod Rule",
		effectType: "Rule",
		desc: `Ohmyrod gets a special message when switching in.`,
		onSwitchIn(pokemon) {
			if (pokemon.baseSpecies.baseSpecies === 'Ohmyrod') {
				this.add('-message', 'it is ohmyrod time :D');
			}
		},
	},
	seriousrule: {
		name: "Serious Rule",
		effectType: "Rule",
		desc: `Pok&eacute;mon with the nature Serious will gain the Serious type on switchin.`,
		onSwitchIn(pokemon) {
			if (pokemon.set.nature === 'Serious') {
				if (pokemon.addType('Serious')) {
					this.add(
						'-start', pokemon, 'typechange', pokemon.getTypes().join('/'),
						'[silent]', '[from] rule: Serious Rule',
					);
				}
			}
		},
	},
	iloverefrigeratorsrule: {
		name: "I love refrigerators Rule",
		effectType: "Rule",
		desc: `Pok&eacute;mon who switch with ally Fridgile active will use Hold Hands on Fridgile.`,
		onSwitchIn(pokemon) {
			if (this.gameType === 'doubles') {
				const ally = pokemon.allies()[0];
				if (ally?.baseSpecies.baseSpecies === 'Fridgile') {
					this.add(`c|${pokemon.name}|I love refrigerators!`);
					const newMove = this.dex.getActiveMove('Hold Hands');
					this.actions.useMove(newMove, pokemon, { target: ally });
				}
			}
		},
	},
	mariokartwiiclause: {
		effectType: 'ValidatorRule',
		name: 'Mario Kart Wii Clause',
		desc: "Mario Kart must use Gorilla Tactics.",
		onValidateTeam(team, format) {
			for (const set of team) {
				if (set.species === 'Mario Kart Wii' && set.ability !== 'Gorilla Tactics') {
					return [set.species + ' must use Gorilla Tactics.'];
				}
			}
		},
	},
	spookysecretclause: {
		name: "Spooky Secret Clause",
		effectType: "Rule",
		desc: `Spooky Secret Clause`,
		onAfterMove(pokemon, target, move) {
			if (pokemon.m.metronome >= 26) this.win(pokemon.side);
		},
	},
	ilovehisuirule: {
		effectType: 'Rule',
		name: 'I Love Hisui Rule',
		desc: "Zorua-Hisui can't put Nasty Plot on its moveset. Adds Nasty Plot to Zorua-Hisui's moveset.",
		onValidateTeam(team, format) {
			for (const set of team) {
				if (set.species === 'Zorua-Hisui' && set.moves.some(m => m === 'Nasty Plot')) {
					return [set.species + ' cannot put Nasty Plot on its moveset.\n(It will be added to its moveset in battle.)'];
				}
			}
		},
		onSwitchIn(pokemon) {
			if (pokemon.species.id !== 'zoruahisui') return;
			for (const move of pokemon.moveSlots) {
				if (move.id === 'nastyplot') return;
			}
			const np = this.dex.moves.get('nastyplot');
			const newMove = {
				move: np.name,
				id: np.id,
				pp: np.pp * 1.6,
				maxpp: np.pp * 1.6,
				target: np.target,
				disabled: false,
				used: false,
				virtual: true,
			};
			pokemon.moveSlots[pokemon.moveSlots.length] = newMove;
			pokemon.baseMoveSlots[pokemon.baseMoveSlots.length] = newMove;
		},
	},
	circallrule: {
		name: "Circall Rule",
		effectType: "Rule",
		desc: `Circall with a special moveset transforms.`,
		onSwitchIn(pokemon) {
			if (pokemon.species.id === 'circall' &&
				pokemon.baseMoves.includes('stankyleg') &&
				pokemon.baseMoves.includes('youwantfun') &&
				pokemon.baseMoves.includes('wariopicrosspuzzle4g') &&
				pokemon.baseMoves.includes('ohmygoooodwaaaaaaaaaanisfokifnouh') &&
				pokemon.hasAbility('bloodlinegreatestachievement')) {
				pokemon.formeChange('Wario-Forbidden-One', null, true);
			}
		},
	},
};
