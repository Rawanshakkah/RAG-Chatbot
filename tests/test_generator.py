from src.generator import generate_answer


query = "What is a Python class?"

context = """

A Class is a blueprint or template used to create objects.
The class describes what an object can contain and do.

A Method is a function defined inside a class.
Methods describe the behavior of an object.

"""


answer = generate_answer(query, context)

print("Query:")
print(query)

print("\n" + "=" * 60)

print("Generated Answer:")

print("=" * 60)

print(answer)