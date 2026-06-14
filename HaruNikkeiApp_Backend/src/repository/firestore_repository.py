import os
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, firestore

load_dotenv()

class FirestoreRepository:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        if not firebase_admin._apps:
            # Usar el nombre exacto de tu archivo
            cred = credentials.Certificate("firebase-adminsdk.json")
            firebase_admin.initialize_app(cred)
        self.db = firestore.client()

    def get_collection(self, collection_name: str):
        return self.db.collection(collection_name)

    def get_all(self, collection_name: str) -> List[Dict[str, Any]]:
        docs = self.db.collection(collection_name).stream()
        return [{**doc.to_dict(), "id": doc.id} for doc in docs]

    def get_by_id(self, collection_name: str, doc_id: str) -> Optional[Dict[str, Any]]:
        doc = self.db.collection(collection_name).document(doc_id).get()
        if doc.exists:
            return {**doc.to_dict(), "id": doc.id}
        return None

    def create(self, collection_name: str, doc_id: str, data: Dict[str, Any]) -> str:
        self.db.collection(collection_name).document(doc_id).set(data)
        return doc_id

    def update(self, collection_name: str, doc_id: str, data: Dict[str, Any]) -> bool:
        doc_ref = self.db.collection(collection_name).document(doc_id)
        if doc_ref.get().exists:
            doc_ref.update(data)
            return True
        return False

    def delete(self, collection_name: str, doc_id: str) -> bool:
        doc_ref = self.db.collection(collection_name).document(doc_id)
        if doc_ref.get().exists:
            doc_ref.delete()
            return True
        return False

    def query_where(self, collection_name: str, field: str, operator: str, value: Any) -> List[Dict[str, Any]]:
        docs = self.db.collection(collection_name).where(field, operator, value).stream()
        return [{**doc.to_dict(), "id": doc.id} for doc in docs]

    def add_subcollection(self, collection_name: str, doc_id: str, subcollection: str, data: Dict[str, Any]) -> str:
        doc_ref = self.db.collection(collection_name).document(doc_id)
        return doc_ref.collection(subcollection).add(data)[1].id

    def get_subcollection(self, collection_name: str, doc_id: str, subcollection: str) -> List[Dict[str, Any]]:
        docs = self.db.collection(collection_name).document(doc_id).collection(subcollection).stream()
        return [{**doc.to_dict(), "id": doc.id} for doc in docs]