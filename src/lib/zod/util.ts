import z from "zod";

export function fieldRequirement(schema: z.ZodType) {
  const isOptional = schema.safeParse(undefined).success;
  const isNullable = schema.safeParse(null).success;

  return {
    isOptional,
    isNullable,
    isRequired: !isOptional
  };
}
