import os
import time
from pathlib import Path
from typing import TypedDict, List, Dict, Any

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.embeddings import Embeddings
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END
from sklearn.feature_extraction.text import TfidfVectorizer

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
RESUME_PATH = BASE_DIR / "resume_data.txt"

app = FastAPI(title="Siddhi Gundecha Portfolio")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    query: str


class GraphState(TypedDict):
    query: str
    clean_query: str
    retrieved: List[Dict[str, Any]]
    answer: str
    mode: str


class TfidfEmbeddings(Embeddings):
    """Lightweight LangChain Embeddings backed by scikit-learn TF-IDF."""

    def __init__(self, texts: List[str]):
        self.vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        self.vectorizer.fit(texts)

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return self.vectorizer.transform(texts).toarray().tolist()

    def embed_query(self, text: str) -> List[float]:
        return self.vectorizer.transform([text]).toarray()[0].tolist()


def build_vectorstore() -> FAISS:
    text = RESUME_PATH.read_text(encoding="utf-8")
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=450,
        chunk_overlap=60,
        separators=["\n\n", "\n", ". ", " "],
    )
    docs = splitter.create_documents([text])
    embeddings = TfidfEmbeddings([d.page_content for d in docs])
    return FAISS.from_documents(docs, embeddings)


vectorstore: FAISS | None = None


@app.on_event("startup")
def startup_event():
    global vectorstore
    vectorstore = build_vectorstore()


def parse_query_node(state: GraphState) -> Dict[str, Any]:
    return {"clean_query": state["query"].strip()}


def retrieve_node(state: GraphState) -> Dict[str, Any]:
    assert vectorstore is not None
    results = vectorstore.similarity_search_with_score(state["clean_query"], k=3)
    retrieved = []
    for doc, l2_distance in results:
        similarity = round(max(0.0, min(1.0, 1.0 / (1.0 + float(l2_distance)))), 2)
        first_line = doc.page_content.splitlines()[0].strip()
        retrieved.append(
            {
                "source": first_line[:60],
                "score": similarity,
                "content": doc.page_content,
            }
        )
    return {"retrieved": retrieved}


def generate_node(state: GraphState) -> Dict[str, Any]:
    context = "\n\n---\n\n".join(item["content"] for item in state["retrieved"])
    api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")

    if api_key:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI

            llm = ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",
                google_api_key=api_key,
                temperature=0.2,
            )
            prompt = ChatPromptTemplate.from_messages(
                [
                    (
                        "system",
                        "You are Siddhi Gundecha's portfolio assistant. Answer concisely using ONLY the provided resume context. If the answer isn't in the context, say so politely.",
                    ),
                    ("human", "Context:\n{context}\n\nQuestion: {question}"),
                ]
            )
            chain = prompt | llm
            res = chain.invoke({"context": context, "question": state["clean_query"]})
            return {"answer": str(res.content), "mode": "langgraph+gemini"}
        except Exception:
            pass

    if not state["retrieved"]:
        return {
            "answer": "I couldn't find relevant details in Siddhi's resume for that question.",
            "mode": "langgraph+faiss",
        }

    top = state["retrieved"][0]["content"]
    secondary = state["retrieved"][1]["content"] if len(state["retrieved"]) > 1 and state["retrieved"][1]["score"] >= 0.35 else ""
    answer = top if not secondary else f"{top}\n\n{secondary}"
    return {"answer": answer, "mode": "langgraph+faiss"}


def build_rag_graph():
    graph = StateGraph(GraphState)
    graph.add_node("parse_query", parse_query_node)
    graph.add_node("retrieve", retrieve_node)
    graph.add_node("generate", generate_node)

    graph.set_entry_point("parse_query")
    graph.add_edge("parse_query", "retrieve")
    graph.add_edge("retrieve", "generate")
    graph.add_edge("generate", END)
    return graph.compile()


rag_graph = build_rag_graph()


@app.post("/api/chat")
def chat(req: ChatRequest):
    start = time.perf_counter()
    result = rag_graph.invoke(
        {
            "query": req.query,
            "clean_query": "",
            "retrieved": [],
            "answer": "",
            "mode": "",
        }
    )
    elapsed_ms = round((time.perf_counter() - start) * 1000)
    return {
        "answer": result["answer"],
        "chunks": result["retrieved"],
        "mode": result["mode"],
        "latency_ms": elapsed_ms,
    }


@app.get("/")
def serve_index():
    return FileResponse(BASE_DIR / "index.html")


app.mount("/", StaticFiles(directory=str(BASE_DIR)), name="static")
