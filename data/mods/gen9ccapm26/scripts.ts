export namespace Mutations {
	export interface MutationStage {
		name: string,
		trigger: string,
		effect: string,
	}
	export interface Mutation {
		pokemon: string,
		mutations: {
			[key: string]: {
				path: number,
				pathName?: string,
				stage1: MutationStage,
				stage2: MutationStage,
				stage3?: MutationStage,
			}
		},
	}
	export const Mutations: { [s: string]: Mutation } = require('./mutations.json');

	/** Adds an Ability to a Pokemon's innates */
	export function addAbility(p: Pokemon, a: string) {
		const abils = p.m.abilities;
		a = Dex.toID(a);
		if (abils.includes(a)) return false;
		abils.push(a);
		return true;
	}

	/** Tries to activate a mutation. */
	export function runMutation(p: Pokemon, l: number | string) {
		const nums = ['', 'one', 'two', 'three'];
		if (typeof l === 'number') l = nums[l];
		if (p.m.mutations[l]) return false;
		p.m.mutations[l] = true;
		return true;
	}

	/** Is a mutation active? */
	export function tryMutation(p: Pokemon, l: number | string) {
		const nums = ['', 'one', 'two', 'three'];
		if (typeof l === 'number') l = nums[l];
		if (!p.m.mutations[l]) return false;
		return true;
	}

	/** 
	 * Is this mutation path active? 
	 * @returns true if it is, false if not
	*/
	export function tryMutationPath(p: Pokemon, path: number) {
		const mutations = Mutations[Dex.toID(p.baseSpecies.baseSpecies)];
		// This mon has no Mutations
		if (!mutations) return false;
		// This mon has only one Mutation path
		if (Object.keys(mutations).length === 1) return true;
		// This mon is not locked to any path yet
		if (!p.m.mutationPath) return false;
		// This mon is locked to another path
		if (p.m.mutationPath !== path) return false;
		return true;
	}

	/** Lock a mon to a mutation path */
	export function runMutationPath(p: Pokemon, l: number) {
		if (p.m.mutationPath) return false;
		p.m.mutationPath = l;
		return true;
	}

	/** Tracks count of a mutation's progress and returns its current counter. */
	export function incrementCounter(p: Pokemon, c: string) {
		let mP = p.m.mutationProgress[p.m.mutationPath as string + c] as number;
		if (!mP) mP = 0;
		mP++;
		return mP;
	}
}

/**
 * .m properties:
 * mutationPath: Pokemon with multiple Mutation paths can specify the locked path with this.
 * mutations: Which mutation levels have activated (1, 2, 3, on the locked path)
 * mutationProgress: open var by mon that tracks a progress on some mutation
 */

export const Scripts: ModdedBattleScriptsData = {
	gen: 9,
	inherit: 'gen9',
	pokemon: {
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
			this.modData('Pokedex', p.id).isNonstandard = 'Unobtainable';
		}
	},
};
