"""
Django Model Generator
Generates Django models from Spec-Kit data models
"""

from typing import List, Dict, Any, Optional
from dataclasses import dataclass
import os


@dataclass
class DjangoField:
    """Represents a Django model field"""
    name: str
    field_type: str
    constraints: List[str]
    foreign_key: Optional[str] = None


@dataclass
class DjangoModel:
    """Represents a Django model"""
    name: str
    fields: List[DjangoField]
    meta_options: Dict[str, Any]


class DjangoModelGenerator:
    """Generates Django models from data specifications"""

    # Map TOON/SQL types to Django field types
    TYPE_MAPPING = {
        'INTEGER': 'IntegerField',
        'TEXT': 'TextField',
        'VARCHAR': 'CharField',
        'BOOLEAN': 'BooleanField',
        'DATE': 'DateField',
        'DATETIME': 'DateTimeField',
        'DECIMAL': 'DecimalField',
        'FLOAT': 'FloatField',
        'JSON': 'JSONField',
        'UUID': 'UUIDField',
    }

    def __init__(self, output_dir: str = 'models'):
        self.output_dir = output_dir
        os.makedirs(output_dir, exist_ok=True)

    def generate_from_spec(self, entities: List[Dict[str, Any]]) -> None:
        """
        Generate Django models from entity specifications

        Args:
            entities: List of entity dictionaries with name and fields
        """
        for entity in entities:
            self.generate_model(entity)

    def generate_model(self, entity: Dict[str, Any]) -> None:
        """Generate a single Django model"""
        model_name = entity['entityName']
        fields = self._parse_fields(entity.get('fields', []))

        # Generate model code
        code = self._generate_model_code(model_name, fields)

        # Write to file
        file_path = os.path.join(
            self.output_dir,
            f"{self._to_snake_case(model_name)}.py"
        )
        with open(file_path, 'w') as f:
            f.write(code)

        print(f"✅ Generated Django model: {file_path}")

    def _generate_model_code(
        self,
        model_name: str,
        fields: List[DjangoField]
    ) -> str:
        """Generate Django model code"""
        code = "from django.db import models\n"
        code += "from django.utils import timezone\n\n\n"

        # Class definition
        code += f"class {model_name}(models.Model):\n"
        code += f'    """{model_name} model generated from Spec-Kit"""\n\n'

        # Fields
        for field in fields:
            code += self._generate_field_code(field)

        # Meta class
        code += "\n    class Meta:\n"
        code += f"        db_table = '{self._to_snake_case(model_name)}'\n"
        code += f"        verbose_name = '{model_name}'\n"
        code += f"        verbose_name_plural = '{model_name}s'\n"
        code += "        ordering = ['-id']\n\n"

        # String representation
        code += "    def __str__(self):\n"
        code += f"        return f'{model_name} {{self.id}}'\n\n"

        # Save method with timestamp
        code += "    def save(self, *args, **kwargs):\n"
        code += "        if not self.created_at:\n"
        code += "            self.created_at = timezone.now()\n"
        code += "        super().save(*args, **kwargs)\n"

        return code

    def _generate_field_code(self, field: DjangoField) -> str:
        """Generate code for a single field"""
        code = f"    {field.name} = models.{field.field_type}("

        # Field options
        options = []

        # Handle primary key
        if 'PRIMARY KEY' in field.constraints:
            options.append("primary_key=True")

        # Handle null/blank
        if 'NOT NULL' not in field.constraints:
            options.append("null=True")
            options.append("blank=True")

        # Handle unique
        if 'UNIQUE' in field.constraints:
            options.append("unique=True")

        # Handle max_length for CharField
        if field.field_type == 'CharField':
            max_length = self._extract_max_length(field.constraints)
            options.append(f"max_length={max_length}")

        # Handle default values
        for constraint in field.constraints:
            if constraint.startswith('DEFAULT'):
                default_value = constraint.replace('DEFAULT', '').strip()
                if default_value == 'CURRENT_TIMESTAMP':
                    options.append("default=timezone.now")
                else:
                    options.append(f"default={default_value}")

        # Handle foreign keys
        if field.foreign_key:
            target_model = field.foreign_key.split('.')[0]
            code = f"    {field.name} = models.ForeignKey("
            code += f"\n        '{target_model}',"
            code += "\n        on_delete=models.CASCADE,"
            options_str = ',\n        '.join(options)
            if options_str:
                code += f"\n        {options_str}"
            code += "\n    )\n"
            return code

        # Standard field
        if options:
            code += ', '.join(options)

        code += ")\n"
        return code

    def _parse_fields(self, fields_data: List[Dict[str, Any]]) -> List[DjangoField]:
        """Parse field specifications into DjangoField objects"""
        django_fields = []

        for field in fields_data:
            field_name = field.get('name', '')
            field_type_raw = field.get('type', 'TEXT')
            constraints = field.get('constraints', [])
            foreign_key = field.get('foreignKey')

            # Map to Django field type
            field_type = self.TYPE_MAPPING.get(
                field_type_raw.upper(),
                'CharField'
            )

            django_fields.append(DjangoField(
                name=field_name,
                field_type=field_type,
                constraints=constraints,
                foreign_key=foreign_key
            ))

        return django_fields

    def _extract_max_length(self, constraints: List[str]) -> int:
        """Extract max_length from constraints"""
        for constraint in constraints:
            if 'max' in constraint.lower():
                try:
                    # Extract number from constraint like "max200"
                    return int(''.join(filter(str.isdigit, constraint)))
                except:
                    pass
        return 255  # Default max_length

    def _to_snake_case(self, name: str) -> str:
        """Convert CamelCase to snake_case"""
        result = []
        for i, char in enumerate(name):
            if char.isupper() and i > 0:
                result.append('_')
            result.append(char.lower())
        return ''.join(result)


def generate_django_serializer(model_name: str, output_dir: str = 'serializers') -> None:
    """Generate a Django REST Framework serializer"""
    os.makedirs(output_dir, exist_ok=True)

    code = "from rest_framework import serializers\n"
    code += f"from .models import {model_name}\n\n\n"
    code += f"class {model_name}Serializer(serializers.ModelSerializer):\n"
    code += f'    """{model_name} serializer with TOON support"""\n\n'
    code += "    class Meta:\n"
    code += f"        model = {model_name}\n"
    code += "        fields = '__all__'\n\n"
    code += "    def to_representation(self, instance):\n"
    code += "        \"\"\"Convert to representation with optional TOON format\"\"\"\n"
    code += "        data = super().to_representation(instance)\n"
    code += "        \n"
    code += "        # Check if TOON format requested\n"
    code += "        request = self.context.get('request')\n"
    code += "        if request and request.query_params.get('format') == 'toon':\n"
    code += "            from core.toon_converter import ToonConverter\n"
    code += "            return ToonConverter.to_toon(data)\n"
    code += "        \n"
    code += "        return data\n"

    file_path = os.path.join(
        output_dir,
        f"{model_name.lower()}_serializer.py"
    )

    with open(file_path, 'w') as f:
        f.write(code)

    print(f"✅ Generated Django serializer: {file_path}")


def generate_django_viewset(model_name: str, output_dir: str = 'views') -> None:
    """Generate a Django REST Framework viewset"""
    os.makedirs(output_dir, exist_ok=True)

    code = "from rest_framework import viewsets, status\n"
    code += "from rest_framework.response import Response\n"
    code += "from rest_framework.decorators import action\n"
    code += f"from .models import {model_name}\n"
    code += f"from .serializers import {model_name}Serializer\n"
    code += "from core.toon_converter import ToonConverter\n\n\n"
    code += f"class {model_name}ViewSet(viewsets.ModelViewSet):\n"
    code += f'    """{model_name} ViewSet with TOON support"""\n'
    code += f"    queryset = {model_name}.objects.all()\n"
    code += f"    serializer_class = {model_name}Serializer\n\n"
    code += "    @action(detail=False, methods=['get'])\n"
    code += "    def toon_list(self, request):\n"
    code += "        \"\"\"Return list in TOON format\"\"\"\n"
    code += "        queryset = self.filter_queryset(self.get_queryset())\n"
    code += "        serializer = self.get_serializer(queryset, many=True)\n"
    code += "        \n"
    code += "        # Convert to TOON\n"
    code += "        toon_data = ToonConverter.to_toon(\n"
    code += f"            {{'{model_name.lower()}s': serializer.data}},\n"
    code += "            delimiter='\\t'\n"
    code += "        )\n"
    code += "        \n"
    code += "        # Calculate statistics\n"
    code += "        stats = ToonConverter.calculate_savings(serializer.data)\n"
    code += "        \n"
    code += "        return Response({\n"
    code += "            'format': 'toon',\n"
    code += "            'data': toon_data,\n"
    code += "            'stats': stats\n"
    code += "        })\n"

    file_path = os.path.join(
        output_dir,
        f"{model_name.lower()}_viewset.py"
    )

    with open(file_path, 'w') as f:
        f.write(code)

    print(f"✅ Generated Django viewset: {file_path}")
