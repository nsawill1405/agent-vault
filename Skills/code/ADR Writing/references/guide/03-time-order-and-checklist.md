# Preserve time order

Only reference ADRs that predate the current record. Within one project, those
records have lower sequence numbers. Never add a link from an older ADR to a
later one.

When creating a batch of ADRs, order them by dependency and write links
in one direction:

```text
foundational ADR <- dependent ADR <- later refinement
```

The dependent record may cite the foundation. The foundation must not predict
or link to the dependent record. Describe an undecided follow-up without an ADR
number or link.

Do not rewrite an accepted ADR when the decision changes. Create a later ADR
whose `supersedes` metadata points to the older record. Leave the older file
unchanged; repository code can derive the reverse relationship.

# Check the draft

Before finishing, verify that:

- the title and opening identify one cohesive choice;
- each paragraph helps explain why that choice fit this problem at that time;
- `tech_stack` contains all and only newly introduced technologies;
- every ADR link resolves backward in time;
- product strategy and generic technology guidance live elsewhere;
- volatile claims link to current primary sources;
- consequences include real costs or risks, not only benefits; and
- the repository's content validation passes through its prescribed task
  runner.
