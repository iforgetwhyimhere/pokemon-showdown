export interface Mutation {
	pokemon: string,
	mutations: {
		[key: string]: {
			path?: number,
			pathName?: string,
			item?: string,
			name: string,
			trigger: string,
			effect: string,
		}
	},
}
export const Mutations: { [s: string]: Mutation } = require('./mutations.json');

export const Scripts: ModdedBattleScriptsData = {
	gen: 9,
	inherit: 'gen9',
	pokemon: {
		// Mutations grant abilities as 'ability:<id>' volatiles on top of the main ability
		hasAbility(ability) {
			if (this.ignoringAbility()) return false;
			if (Array.isArray(ability)) return ability.some(abil => this.hasAbility(abil));
			const id = this.battle.toID(ability);
			return this.ability === id || !!this.volatiles['ability:' + id];
		},
	},
	init() {
		for (const p of this.species.all()) {
			if (!p.exists || p.isNonstandard) continue;
			if (p.tier === 'Petmod') continue;
			p.isNonstandard = 'Unobtainable';
		}
	}
};