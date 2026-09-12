from pathlib import Path

from src.pdf_loader import load_pdf
from src.text_splitter import split_pages
from src.vector_store import create_vector_store


DATA_DIR = Path("data")

pdf_files = sorted(DATA_DIR.glob("*.pdf"))

documents = []

for pdf_file in pdf_files:
    documents.extend(load_pdf(str(pdf_file)))


# Create chunks
chunks = split_pages(documents)

print("Total chunks:", len(chunks))


# Create vector store
collection = create_vector_store(chunks)

print("Vector store created successfully!")
print("Number of chunks stored:", collection.count())