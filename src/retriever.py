import re

import chromadb
from src.embeddings import create_embedding_model


CHROMA_PATH = "python_course_chroma_db"
COLLECTION_NAME = "python_course_documents"


# Load the multilingual embedding model
embedding_model = create_embedding_model()


# Create ChromaDB client
client = chromadb.PersistentClient(
    path=CHROMA_PATH
)


# Get the Python course collection
collection = client.get_collection(
    name=COLLECTION_NAME
)


def extract_keywords(query):
    """
    Extract useful technical keywords from the query.
    """

    technical_keywords = [
        "python",
        "class",
        "object",
        "oop",
        "method",
        "attribute",
        "function",
        "inheritance",
        "polymorphism",
        "encapsulation",
        "abstraction",
        "constructor",
        "init",
        "self",
        "list",
        "tuple",
        "set",
        "dictionary",
        "dict",
        "loop",
        "for",
        "while",
        "if",
        "elif",
        "else",
        "flask",
        "tkinter",
        "numpy",
        "pandas",
        "matplotlib",
        "scikit-learn",
        "machine learning",
        "database",
        "file",
        "git",
    ]

    query_lower = query.lower()

    found_keywords = []

    for keyword in technical_keywords:
        if keyword in query_lower:
            found_keywords.append(keyword)

    return found_keywords


def retrieve_documents(query, top_k=3):
    """
    Search the Python course vector database
    using multilingual semantic embeddings.
    """

    # Create query embedding
    query_embedding = embedding_model.encode(
        [query]
    ).tolist()

    # Retrieve more candidates than needed
    candidate_count = max(top_k * 3, 10)

    results = collection.query(
        query_embeddings=query_embedding,
        n_results=candidate_count
    )

    documents = results["documents"][0]
    metadatas = results["metadatas"][0]
    distances = results["distances"][0]

    # Extract technical keywords
    keywords = extract_keywords(query)

    scored_results = []

    for document, metadata, distance in zip(
        documents,
        metadatas,
        distances
    ):

        document_lower = document.lower()

        # Start with semantic similarity score
        score = 1 / (1 + distance)

        # Add keyword matching bonus
        for keyword in keywords:

            if keyword in document_lower:

                score += 1.0

        scored_results.append({
            "document": document,
            "metadata": metadata,
            "distance": distance,
            "score": score
        })

    # Sort by combined score
    scored_results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    # Keep only top_k results
    scored_results = scored_results[:top_k]

    # Return results in the same format expected by chat.py
    return {
        "documents": [[
            item["document"]
            for item in scored_results
        ]],

        "metadatas": [[
            item["metadata"]
            for item in scored_results
        ]],

        "distances": [[
            item["distance"]
            for item in scored_results
        ]]
    }