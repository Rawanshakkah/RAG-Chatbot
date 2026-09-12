import chromadb
from src.embeddings import create_embedding_model


# Load the multilingual embedding model
embedding_model = create_embedding_model()


def create_vector_store(chunks):
    """
    Create a ChromaDB collection and store
    Python course chunks with multilingual embeddings.
    """

    client = chromadb.PersistentClient(
        path="python_course_chroma_db"
    )

    collection = client.get_or_create_collection(
        name="python_course_documents"
    )

    documents = []
    metadatas = []
    ids = []

    for index, chunk in enumerate(chunks):

        documents.append(chunk["text"])

        metadatas.append({
            "source": chunk["source"],
            "page": chunk["page"]
        })

        ids.append(f"python_chunk_{index}")

    # Create multilingual embeddings
    embeddings = embedding_model.encode(
        documents
    ).tolist()

    collection.add(
        ids=ids,
        documents=documents,
        metadatas=metadatas,
        embeddings=embeddings
    )

    return collection