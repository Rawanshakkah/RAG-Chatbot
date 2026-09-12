from pathlib import Path

from src.pdf_loader import load_pdf


DATA_DIR = Path("data")

pdf_files = sorted(DATA_DIR.glob("*.pdf"))


for pdf_path in pdf_files:
    print("\n" + "#" * 60)
    print(f"FILE: {pdf_path}")
    print("#" * 60)

    pages = load_pdf(str(pdf_path))

    print(f"Number of pages: {len(pages)}")

    for page in pages:
        print("\n" + "=" * 50)
        print(f"Page: {page['page']}")
        print(page["text"][:300])