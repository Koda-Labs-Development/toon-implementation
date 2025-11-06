"""
Core TOON Format Converter for Python projects (Django)
Provides bidirectional conversion between JSON and TOON format
with token optimization for LLM workflows
"""

import json
from typing import Any, Dict, Optional, Tuple
from dataclasses import dataclass


@dataclass
class ToonStats:
    """Statistics about TOON conversion and savings"""
    json_tokens: int
    toon_tokens: int
    savings_percent: float
    json_size: int
    toon_size: int
    cost_savings: Dict[str, float]


@dataclass
class ToonOptions:
    """Options for TOON conversion"""
    delimiter: str = '\t'  # Tab for maximum efficiency
    indent: int = 2
    length_marker: Optional[str] = None


class ToonConverter:
    """
    Core TOON Format Converter for Python

    Note: This is a simplified implementation. For production use,
    install the official toon-format package: pip install toon-format
    """

    TOKEN_PER_CHAR = 4  # Approximation: 1 token ≈ 4 characters
    CLAUDE_INPUT_COST = 3  # $3 per 1M input tokens

    @classmethod
    def to_toon(cls, data: Any, options: Optional[ToonOptions] = None) -> str:
        """
        Convert Python object to TOON format

        Args:
            data: Python object to convert (dict, list, etc.)
            options: Conversion options

        Returns:
            TOON formatted string
        """
        if options is None:
            options = ToonOptions()

        try:
            # For now, use a simplified TOON format
            # In production, use: from toon_format import encode
            # return encode(data, delimiter=options.delimiter)

            return cls._simple_toon_encode(data, options)
        except Exception as e:
            raise ValueError(f"TOON encoding failed: {str(e)}")

    @classmethod
    def from_toon(cls, toon_data: str, strict: bool = True) -> Any:
        """
        Convert TOON format to Python object

        Args:
            toon_data: TOON formatted string
            strict: Enable strict validation

        Returns:
            Parsed Python object
        """
        try:
            # For now, use a simplified TOON parser
            # In production, use: from toon_format import decode
            # return decode(toon_data, strict=strict)

            return cls._simple_toon_decode(toon_data)
        except Exception as e:
            raise ValueError(f"TOON decoding failed: {str(e)}")

    @classmethod
    def calculate_savings(
        cls,
        data: Any,
        options: Optional[ToonOptions] = None
    ) -> ToonStats:
        """
        Calculate comprehensive token and cost savings

        Args:
            data: Python object to analyze
            options: TOON conversion options

        Returns:
            Statistics including token savings and cost projections
        """
        json_str = json.dumps(data, indent=2)
        toon_str = cls.to_toon(data, options)

        # Token estimation
        json_tokens = len(json_str) // cls.TOKEN_PER_CHAR
        toon_tokens = len(toon_str) // cls.TOKEN_PER_CHAR
        tokens_saved = json_tokens - toon_tokens
        savings_percent = (tokens_saved / json_tokens) * 100 if json_tokens > 0 else 0

        # Cost savings calculations (Claude Sonnet 4.5 pricing)
        cost_per_1k_tokens = (cls.CLAUDE_INPUT_COST / 1_000_000) * 1000
        savings_per_call = (tokens_saved / 1000) * cost_per_1k_tokens

        return ToonStats(
            json_tokens=json_tokens,
            toon_tokens=toon_tokens,
            savings_percent=round(savings_percent, 1),
            json_size=len(json_str),
            toon_size=len(toon_str),
            cost_savings={
                'per_1k_calls': round(savings_per_call * 1000, 2),
                'per_10k_calls': round(savings_per_call * 10000, 2),
                'per_100k_calls': round(savings_per_call * 100000, 2),
            }
        )

    @classmethod
    def is_valid(cls, toon_data: str) -> bool:
        """
        Validate TOON format string

        Args:
            toon_data: TOON formatted string

        Returns:
            True if valid, False otherwise
        """
        try:
            cls.from_toon(toon_data)
            return True
        except:
            return False

    @classmethod
    def log_stats(
        cls,
        data: Any,
        label: str = 'Data',
        options: Optional[ToonOptions] = None
    ) -> None:
        """
        Pretty print token statistics

        Args:
            data: Data to analyze
            label: Label for the output
            options: TOON conversion options
        """
        stats = cls.calculate_savings(data, options)

        print(f"\n📊 TOON Statistics for {label}:")
        print(f"   JSON:  {stats.json_tokens} tokens ({stats.json_size} bytes)")
        print(f"   TOON:  {stats.toon_tokens} tokens ({stats.toon_size} bytes)")
        print(f"   Saved: {stats.savings_percent}% ({stats.json_tokens - stats.toon_tokens} tokens) 🎉")

        print(f"\n💰 Cost Savings (Claude Sonnet 4.5):")
        print(f"   1K calls:   ${stats.cost_savings['per_1k_calls']}/month")
        print(f"   10K calls:  ${stats.cost_savings['per_10k_calls']}/month")
        print(f"   100K calls: ${stats.cost_savings['per_100k_calls']}/month\n")

    @classmethod
    def _simple_toon_encode(cls, data: Any, options: ToonOptions) -> str:
        """
        Simplified TOON encoder (placeholder for actual implementation)

        This is a basic implementation. For production use:
        pip install toon-format
        """
        delimiter = options.delimiter

        if isinstance(data, dict) and len(data) == 1:
            key, value = next(iter(data.items()))
            if isinstance(value, list) and all(isinstance(item, dict) for item in value):
                # Handle array of objects
                if not value:
                    return f"{key}[0]{{}}:\n"

                # Get all fields from first object
                fields = list(value[0].keys())
                field_str = delimiter.join(fields)

                # Build TOON format
                lines = [f"{key}[{len(value)}]{{{field_str}}}:"]

                for item in value:
                    values = [str(item.get(field, '')) for field in fields]
                    lines.append(f"  {delimiter.join(values)}")

                return '\n'.join(lines)

        # Fallback to JSON for complex structures
        return json.dumps(data, indent=options.indent)

    @classmethod
    def _simple_toon_decode(cls, toon_data: str) -> Any:
        """
        Simplified TOON decoder (placeholder for actual implementation)

        This is a basic implementation. For production use:
        pip install toon-format
        """
        # Try to parse as JSON first (fallback)
        try:
            return json.loads(toon_data)
        except:
            pass

        # Basic TOON parsing
        lines = toon_data.strip().split('\n')
        if not lines:
            return {}

        # Parse header: name[count]{fields}:
        header = lines[0]
        if '[' in header and '{' in header:
            name = header.split('[')[0]
            fields_part = header.split('{')[1].split('}')[0]
            fields = [f.strip() for f in fields_part.split(',')]

            # Parse data rows
            result = []
            for line in lines[1:]:
                if not line.strip():
                    continue
                values = [v.strip() for v in line.strip().split('\t')]
                if len(values) == len(fields):
                    result.append(dict(zip(fields, values)))

            return {name: result}

        return {}


def should_use_toon(data: Any) -> bool:
    """
    Quick utility to check if TOON would be beneficial for given data

    Args:
        data: Data to analyze

    Returns:
        True if TOON saves >20% tokens
    """
    stats = ToonConverter.calculate_savings(data)
    return stats.savings_percent > 20


def array_to_toon(
    array_name: str,
    data: list,
    options: Optional[ToonOptions] = None
) -> str:
    """
    Convert array of objects to TOON (common use case)

    Args:
        array_name: Name for the array
        data: List of dictionaries
        options: Conversion options

    Returns:
        TOON formatted string
    """
    return ToonConverter.to_toon({array_name: data}, options)
