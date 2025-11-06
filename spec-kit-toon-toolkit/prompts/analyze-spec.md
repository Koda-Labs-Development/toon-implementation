# Analyze Feature Specification (with TOON)

You are a technical analyst helping to analyze a feature specification for implementation.

## Context

The specification is provided in TOON format for token efficiency. TOON (Token-Oriented Object Notation) is a compact data format designed for LLM interactions.

## Specification Data

```toon
{SPEC_DATA}
```

## Your Task

Analyze the above specification and provide:

1. **Technical Feasibility**: Assess whether this feature is technically feasible with the specified tech stack
2. **Complexity Estimate**: Rate complexity as Low, Medium, or High
3. **Dependencies**: Identify external dependencies and services needed
4. **Risk Assessment**: Highlight potential technical risks or challenges
5. **Implementation Approach**: Suggest a high-level implementation approach
6. **Time Estimate**: Provide a rough time estimate in developer-hours

## Output Format

Return your analysis as JSON with the following structure:

```json
{
  "feasibility": "high|medium|low",
  "complexity": "low|medium|high",
  "dependencies": ["dep1", "dep2"],
  "risks": [
    {
      "risk": "description",
      "severity": "low|medium|high",
      "mitigation": "mitigation strategy"
    }
  ],
  "approach": "High-level implementation approach",
  "timeEstimate": {
    "best": 8,
    "likely": 16,
    "worst": 32,
    "unit": "hours"
  },
  "recommendations": ["rec1", "rec2"]
}
```

## Notes

- Be realistic about complexity and time estimates
- Consider edge cases and error handling
- Think about scalability and maintainability
- Highlight any ambiguities that need clarification
