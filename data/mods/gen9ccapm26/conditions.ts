import { Mutations } from './scripts';

export const Conditions: import('../../../sim/dex-conditions').ModdedConditionDataTable = {
	aerodactyl: {
		name: 'aerodactyl',
		onAfterMove(source, target, move) {
			if (move.type === 'Rock') {
				if (Mutations.runMutation(source, 1)) {
					source.formeChange('aerodactylmega', null, true);
				}
			}
			if (source.hasAbility('toughclaws') && move.flags['contact']) {
				if (Mutations.runMutation(source, 2)) {
					source.baseMoveSlots[source.baseMoveSlots.length] = 
					source.moveSlots[source.moveSlots.length] = {
						id: 'closecombat' as ID,
						move: 'closecombat',
						pp: 8,
						maxpp: 8,
						used: false,
						disabled: false,
					};
				}
			}
			if (move.id === 'closecombat') {
				Mutations.runMutation(source, 3);
			}
		},
		onModifyMove(move, pokemon, target) {
			if (Mutations.tryMutation(pokemon, 3)) move.flags['contact'] = 1;
		},
	},
	aggron: {
		name: 'aggron',
		onDamagingHit(damage, target, source, move) {
			if (Mutations.incrementCounter(target, '1') >= 2) {
				if (Mutations.runMutation(target, 1)) {
					this.boost({ def: 1, spd: 1 }, target);
				}
			}
		},
		onSetStatus(status, target, source, effect) {
			if ((effect as Move)?.status && Mutations.tryMutation(target, 1)) {
				this.add('-immune', target, '[from] mutation: Indestructible');
			}
			return false;
		},
		onAfterMove(source, target, move) {
			if (move.id === 'heavyslam') Mutations.incrementCounter(source, '2');
		},
		onModifyWeight(weighthg, pokemon) {
			if (Mutations.tryMutation(pokemon, 2)) return this.chainModify(2);
		},
		onBasePower(bp, source, target, move) {
			if (Mutations.tryMutation(source, 2) && move.id === 'heavyslam') return 120;
		},
		onAfterEachBoost(boost, target, source, effect) {
			if (source.boosts.def >= 6) {
				Mutations.runMutation(source, 3);
				source.formeChange('aggronmega', null, true);
			}
		},
		onModifyMove(move, pokemon, target) {
			if (move.type === 'Steel' && Mutations.tryMutation(pokemon, 3)) move.drain = [1, 4]; 
		},
	}
}
