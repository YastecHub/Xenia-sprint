/** 100 level and JUPEB maps have Tests and a Final Boss; medical maps have Clinical levels. */
export const usesTests = (track?: string | null) => track === "100l" || track === "jupeb" || track === "jamb";
