from src.retriever import retrieve_documents
from src.generator import generate_answer


def process_chat(query, history=None):
    """
    Process a user question using the Python course RAG system.

    Steps:
    1. Build a contextual retrieval query using conversation history.
    2. Retrieve relevant course documents.
    3. Build the context.
    4. Generate an answer using the retrieved course material
       and conversation history.
    5. Return the answer and source information.
    """

    if history is None:
        history = []


    # --------------------------------------------------
    # Build contextual query for retrieval
    # --------------------------------------------------

    retrieval_query = query

    if history:

        previous_messages = history[-4:]

        conversation_context = []

        for message in previous_messages:

            role = message.get("role", "")
            content = message.get("content", "")

            if role == "user":
                conversation_context.append(
                    f"User: {content}"
                )

            elif role == "assistant":
                conversation_context.append(
                    f"Assistant: {content}"
                )

        retrieval_query = (
            "\n".join(conversation_context)
            + "\nUser's current question: "
            + query
        )


    # --------------------------------------------------
    # Retrieve relevant documents
    # --------------------------------------------------

    results = retrieve_documents(
        retrieval_query,
        top_k=3
    )

    documents = results["documents"][0]
    metadatas = results["metadatas"][0]


    # --------------------------------------------------
    # Build context
    # --------------------------------------------------

    context = "\n\n".join(documents)


    # --------------------------------------------------
    # Generate answer
    # --------------------------------------------------

    answer = generate_answer(
        query=query,
        context=context,
        history=history
    )


    # --------------------------------------------------
    # Prepare sources
    # --------------------------------------------------

    sources = []

    for metadata in metadatas:

        source_path = metadata["source"]

        sources.append({
            "file": source_path.split("\\")[-1].split("/")[-1],
            "page": metadata["page"]
        })


    # --------------------------------------------------
    # Update conversation history
    # --------------------------------------------------

    history.append({
        "role": "user",
        "content": query
    })

    history.append({
        "role": "assistant",
        "content": answer
    })


    # --------------------------------------------------
    # Return result
    # --------------------------------------------------

    return {
        "answer": answer,
        "sources": sources,
        "history": history
    }