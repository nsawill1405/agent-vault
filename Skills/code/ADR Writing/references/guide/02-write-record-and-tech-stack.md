# Write a compact record

Use the local template. If it permits a summary, open with one or two sentences
that state the outcome and main reason. When the repository has no stronger
convention, use:

1. `Context` for the problem, decisive forces, and relevant prior decisions.
2. `Decision` for an active, unambiguous statement of what the project will do
   and why it fits those forces.
3. `Consequences` for meaningful benefits, costs, risks, and revisit triggers.

Add `Alternatives` only for genuinely viable options. Add acceptance
criteria when a Proposed ADR depends on evidence from a spike or measurable
gate. Do not add sections merely to fill a template.

Use the shortest record that preserves the decision logic. A longer ADR fits a
cohesive technology rollout, detailed NFRs, or close alternatives. Do not split
based on length. Cut generic material and routine implementation detail first,
then split only the parts that make sense as independent decisions.

# Treat tech_stack as adoption metadata

`tech_stack` records technologies this ADR introduces to this project's stack,
not document keywords, every technology mentioned, or existing dependencies.

- Include every catalogable technology newly adopted by this decision.
- Exclude technologies already adopted by the project, incidental
  implementation technologies not adopted by the decision, and rejected or
  comparison options.
- Omit `tech_stack` when the decision introduces no technology.
- An inherited ADR stub must not define `tech_stack`; it derives the source
  ADR's technologies.
- If the knowledge-base catalog lacks an introduced technology, add its
  canonical entry using the ADR's adoption date. If the project index keeps a
  full current-stack list, update that list too.

For example, an ADR that adopts Temporal for the first time may mention an
existing PostgreSQL deployment and reject AWS Step Functions. Use
`tech_stack: ["Temporal"]`.
