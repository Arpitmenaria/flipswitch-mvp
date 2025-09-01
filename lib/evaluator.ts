import murmurhash from "murmurhash";

export type Rule = {
  attribute: string;
  comparator: "=" | "in";
  value: any;
  rolloutPercentage?: number; // 0..100
};

export type CompiledFlag = {
  id: string;
  key: string;
  defaultValue: boolean;
  isEnabled: boolean;
  rules: Rule[];
  workspaceId: string;
};

export function bucket(workspaceId: string, flagKey: string, unitId: string): number {
  const seed = `${workspaceId}:${flagKey}:${unitId}`;
  const h = murmurhash.v3(seed) >>> 0; // unsigned
  return h % 100;
}

export function evaluateFlag(flag: CompiledFlag, unitId: string, attributes: Record<string, any>): { value: boolean, reason: string } {
  if (!flag || !flag.isEnabled) return { value: flag?.defaultValue ?? false, reason: "default_disabled" };
  if (!Array.isArray(flag.rules)) return { value: flag.defaultValue, reason: "no_rules" };

  for (const rule of flag.rules) {
    const attrVal = rule.attribute === "*" ? "*" : attributes?.[rule.attribute];
    let match = false;

    if (rule.comparator === "=") {
      match = (rule.attribute === "*") || (attrVal === rule.value);
    } else if (rule.comparator === "in") {
      const list = Array.isArray(rule.value) ? rule.value : [rule.value];
      match = list.includes(attrVal);
    }

    if (match) {
      if (typeof rule.rolloutPercentage === "number") {
        const b = bucket(flag.workspaceId, flag.key, unitId);
        if (b < rule.rolloutPercentage) return { value: true, reason: "rule_match_rollout" };
        // if rollout fails, continue to next rule
      } else {
        return { value: true, reason: "rule_match" };
      }
    }
  }

  return { value: flag.defaultValue, reason: "fallback" };
}
