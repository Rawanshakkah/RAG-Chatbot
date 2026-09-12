from pathlib import Path

from src.pdf_loader import load_pdf
from src.text_splitter import split_pages


DATA_DIR = Path("data")

pdf_files = sorted(DATA_DIR.glob("*.pdf"))


for pdf_path in pdf_files:
    print("\n" + "#" * 60)
    print(f"FILE: {pdf_path}")
    print("#" * 60)

    pages = load_pdf(str(pdf_path))

    chunks = split_pages(pages)

    print(f"Number of pages: {len(pages)}")
    print(f"Number of chunks: {len(chunks)}")

    for i, chunk in enumerate(chunks, start=1):
        print("\n" + "=" * 60)
        print(f"Chunk {i}")
        print("=" * 60)

        print("Source:", chunk["source"])
        print("Page:", chunk["page"])
        print("Text:")
        print(chunk["text"][:500])