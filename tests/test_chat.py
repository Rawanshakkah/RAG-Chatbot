from src.chat import process_chat


history = []


# --------------------------------------------------
# First question
# --------------------------------------------------

query1 = "ما هي الـ Class في بايثون؟"

result1 = process_chat(
    query1,
    history
)

history = result1["history"]

print("=" * 60)
print("Question 1:")
print(query1)

print("\nAnswer 1:")
print(result1["answer"])


# --------------------------------------------------
# Second question
# --------------------------------------------------

query2 = "ماذا تُنشئ؟"

result2 = process_chat(
    query2,
    history
)

history = result2["history"]

print("\n" + "=" * 60)
print("Question 2:")
print(query2)

print("\nAnswer 2:")
print(result2["answer"])


# --------------------------------------------------
# Sources
# --------------------------------------------------

print("\n" + "=" * 60)
print("Sources:")
print("=" * 60)

for source in result2["sources"]:
    print(
        f"{source['file']} — Page {source['page']}"
    )