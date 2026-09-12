import chromadb


client = chromadb.Client()

collection = client.create_collection(
    name="test_python_course"
)

collection.add(
    ids=["1", "2"],
    documents=[
        "Python classes are blueprints used to create objects.",
        "A Python class can contain attributes and methods."
    ]
)

results = collection.query(
    query_texts=["What is a Python class?"],
    n_results=2
)

print("ChromaDB test successful!")

print("Results:")

print(results["documents"])