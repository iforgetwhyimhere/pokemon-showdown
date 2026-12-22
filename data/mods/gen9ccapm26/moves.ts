export const Moves: import('../../../sim/dex-moves').ModdedMoveDataTable = {
	tornadoofsouls: {
		num: -2601,
		accuracy: 100,
		basePower: 120,
		category: "Special",
		name: "Tornado of Souls",
		shortDesc: "1.1x power for each fainted ally (max 1.5x).",
		pp: 10,
		noPPBoosts: false,
		priority: 0,
		flags: {protect: 1, mirror: 1, wind: 1, sound: 1, bypasssub: 1},
		onPrepareHit(target, source) {
			this.attrLastMove('[still]');
			this.add('-anim', source, 'Hurricane', target);
		},
		onBasePower(basePower, source) {
			const fainted = 1 + 0.1 * Math.min(source.side.totalFainted, 5);
			this.debug(`BP mod: ${fainted}`);
			return this.chainModify(fainted);
		},
		target: "normal",
		type: "Flying",
	},
};
