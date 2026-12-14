import { useCallback, useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  FileText, Plus, Search, Share2, Trash2, Upload, Bold, Italic,
  Underline as UnderlineIcon, List, ListOrdered, Heading1, Heading2,
  ChevronDown, Cloud, Check, Menu, X, Users, Clock, FilePlus2
} from "lucide-react";
import "./style.css";

const API = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/api`;

export default function App() {
  const [user, setUser] = useState("shaheen@example.com");
  const [documents, setDocuments] = useState({ owned: [], shared: [] });
  const [active, setActive] = useState(null);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [permission, setPermission] = useState("editor");
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-User": user,
        ...options.headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "Something went wrong");
    return data;
  }, [user]);

  const notify = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  const refresh = useCallback(async () => {
    try {
      const data = await request("/documents");
      setDocuments(data);
    } catch (error) {
      notify(error.message);
    }
  }, [request]);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: "",
    editorProps: {
      attributes: {
        class: "document-content",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor }) => setContent(editor.getHTML()),
  });

  useEffect(() => {
    setActive(null);
    setLoaded(false);
    setContent("");
    setTitle("");
    if (editor) editor.commands.clearContent();
    refresh();
  }, [user]);

  useEffect(() => {
    if (!active || !loaded) return;
    const timer = setTimeout(async () => {
      setSaving(true);
      try {
        await request(`/documents/${active.id}`, {
          method: "PUT",
          body: JSON.stringify({ title, content }),
        });
        setSaving(false);
        refresh();
      } catch (error) {
        setSaving(false);
        notify(error.message);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [content, title, active, loaded, request, refresh]);

  async function openDocument(doc) {
    try {
      setLoaded(false);
      const data = await request(`/documents/${doc.id}`);
      setActive(data);
      setTitle(data.title);
      setContent(data.content || "");
      if (editor) editor.commands.setContent(data.content || "");
      setLoaded(true);
    } catch (error) {
      notify(error.message);
    }
  }

  async function createDocument() {
    try {
      const doc = await request("/documents", {
        method: "POST",
        body: JSON.stringify({ title: "Untitled document", content: "" }),
      });
      await refresh();
      await openDocument(doc);
      notify("New document created");
    } catch (error) {
      notify(error.message);
    }
  }

  async function deleteDocument() {
    if (!active || !confirm("Delete this document permanently?")) return;
    try {
      await request(`/documents/${active.id}`, { method: "DELETE" });
      setActive(null);
      setLoaded(false);
      setTitle("");
      setContent("");
      editor?.commands.clearContent();
      await refresh();
      notify("Document deleted");
    } catch (error) {
      notify(error.message);
    }
  }

  async function shareDocument(event) {
    event.preventDefault();
    try {
      await request(`/documents/${active.id}/share`, {
        method: "POST",
        body: JSON.stringify({ email: shareEmail, permission }),
      });
      setShareOpen(false);
      setShareEmail("");
      notify("Document shared successfully");
      refresh();
    } catch (error) {
      notify(error.message);
    }
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    try {
      const response = await fetch(`${API}/upload`, {
        method: "POST",
        headers: { "X-User": user },
        body: form,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Upload failed");
      await refresh();
      await openDocument(data);
      notify("File imported successfully");
    } catch (error) {
      notify(error.message);
    }
    event.target.value = "";
  }

  const allDocs = [...documents.owned, ...documents.shared];
  const filtered = allDocs.filter((doc) =>
    doc.title.toLowerCase().includes(search.toLowerCase())
  );
  const isOwner = active?.owner?.toLowerCase() === user.toLowerCase();

  function tool(label, Icon, action, activeState = false) {
    return (
      <button
        key={label}
        title={label}
        onClick={action}
        className={`tool-button ${activeState ? "tool-active" : ""}`}
      >
        <Icon size={17} />
      </button>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><FileText size={22} /></div>
          <span>Ajaia<span className="brand-light">Docs</span></span>
        </div>
        <div className="top-actions">
          {active && (
            <div className="save-status">
              {saving ? <Cloud size={15} /> : <Check size={15} />}
              <span>{saving ? "Saving..." : "All changes saved"}</span>
            </div>
          )}
          <select className="user-select" value={user} onChange={(e) => setUser(e.target.value)}>
            <option value="shaheen@example.com">Shaheen (Owner)</option>
            <option value="alex@example.com">Alex (Demo user)</option>
            <option value="sam@example.com">Sam (Demo user)</option>
          </select>
          <div className="avatar">{user[0].toUpperCase()}</div>
        </div>
      </header>

      <div className="workspace">
        {sidebarOpen && (
          <aside className="sidebar">
            <button className="new-button" onClick={createDocument}>
              <Plus size={19} /> New document
            </button>

            <div className="side-section">
              <div className="section-heading">WORKSPACE</div>
              <button className="side-link selected" onClick={() => { setActive(null); setLoaded(false); }}>
                <FileText size={17} /> All documents
                <span className="count">{allDocs.length}</span>
              </button>
              <div className="side-link">
                <Users size={17} /> Shared with me
                <span className="count">{documents.shared.length}</span>
              </div>
            </div>

            <div className="side-section recent-section">
              <div className="section-heading">YOUR DOCUMENTS</div>
              {documents.owned.map((doc) => (
                <button key={doc.id} className={`document-link ${active?.id === doc.id ? "doc-selected" : ""}`} onClick={() => openDocument(doc)}>
                  <FileText size={16} /><span>{doc.title}</span>
                </button>
              ))}
              {documents.owned.length === 0 && <p className="empty-small">No documents yet</p>}
            </div>

            <div className="sidebar-bottom">
              <div className="storage-card">
                <div className="storage-icon"><Cloud size={18} /></div>
                <div><strong>Your workspace</strong><p>Documents saved locally</p></div>
              </div>
              <p className="version">Ajaia Docs · Demo workspace</p>
            </div>
          </aside>
        )}

        <main className="main-area">
          <div className="page-toolbar">
            <button className="icon-button" onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle sidebar"><Menu size={19} /></button>
            <div className="breadcrumb">Workspace <span>/</span> {active ? title : "All documents"}</div>
            <div className="page-actions">
              <label className="upload-button">
                <Upload size={16} /> Import file
                <input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={uploadFile} hidden />
              </label>
              {active && isOwner && (
                <button className="share-button" onClick={() => setShareOpen(true)}><Share2 size={16} /> Share</button>
              )}
            </div>
          </div>

          {!active ? (
            <section className="dashboard">
              <div className="welcome">
                <div>
                  <div className="eyebrow">YOUR WORKSPACE</div>
                  <h1>Good work starts<br />with a blank page.</h1>
                  <p>Create, organize and share your team's documents in one place.</p>
                  <button className="primary-button" onClick={createDocument}><Plus size={18} /> Create a document</button>
                </div>
                <div className="welcome-art">
                  <div className="art-sheet"><div></div><div></div><div></div><div></div><div></div></div>
                  <div className="art-orbit"></div>
                </div>
              </div>

              <div className="documents-heading">
                <div><h2>Recent documents</h2><p>Your documents and files in one place.</p></div>
                <div className="search-box"><Search size={17}/><input placeholder="Search documents..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
              </div>

              {filtered.length ? (
                <div className="document-grid">
                  {filtered.map((doc) => (
                    <button key={doc.id} className="document-card" onClick={() => openDocument(doc)}>
                      <div className="card-preview"><FileText size={30}/><div className="preview-lines"><i></i><i></i><i></i></div></div>
                      <div className="card-info"><strong>{doc.title}</strong><span>{doc.category === "shared" ? "Shared with you" : "Owned by you"}</span></div>
                      <div className="card-footer"><Clock size={13}/> Updated {new Date(doc.updated_at).toLocaleDateString()}</div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><FilePlus2 size={28}/></div>
                  <h3>{search ? "No matching documents" : "Your workspace is ready"}</h3>
                  <p>{search ? "Try another search term." : "Create your first document or import a TXT or Markdown file."}</p>
                  {!search && <button className="secondary-button" onClick={createDocument}><Plus size={16}/> Create your first document</button>}
                </div>
              )}
            </section>
          ) : (
            <section className="editor-page">
              <div className="editor-heading">
                <input className="title-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled document" maxLength={200} />
                <div className="editor-meta">{active.category === "shared" ? `Shared by ${active.owner}` : "Private document"} · Last edited {new Date(active.updated_at).toLocaleString()}</div>
              </div>

              <div className="editor-toolbar">
                {tool("Bold", Bold, () => editor?.chain().focus().toggleBold().run(), editor?.isActive("bold"))}
                {tool("Italic", Italic, () => editor?.chain().focus().toggleItalic().run(), editor?.isActive("italic"))}
                {tool("Underline", UnderlineIcon, () => editor?.chain().focus().toggleUnderline().run(), editor?.isActive("underline"))}
                <span className="toolbar-divider"></span>
                {tool("Heading 1", Heading1, () => editor?.chain().focus().toggleHeading({level:1}).run(), editor?.isActive("heading",{level:1}))}
                {tool("Heading 2", Heading2, () => editor?.chain().focus().toggleHeading({level:2}).run(), editor?.isActive("heading",{level:2}))}
                <span className="toolbar-divider"></span>
                {tool("Bulleted list", List, () => editor?.chain().focus().toggleBulletList().run(), editor?.isActive("bulletList"))}
                {tool("Numbered list", ListOrdered, () => editor?.chain().focus().toggleOrderedList().run(), editor?.isActive("orderedList"))}
                <div className="toolbar-spacer"></div>
                {isOwner && <button className="delete-button" onClick={deleteDocument}><Trash2 size={16}/> Delete</button>}
              </div>

              <div className="paper-wrap">
                <div className="paper">
                  <EditorContent editor={editor} />
                </div>
              </div>
              {active.category === "shared" && !isOwner && <div className="shared-note">You are viewing a document shared with you. Your access depends on the owner's permission.</div>}
            </section>
          )}
        </main>
      </div>

      {shareOpen && (
        <div className="modal-backdrop" onClick={() => setShareOpen(false)}>
          <div className="share-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading"><div><h2>Share document</h2><p>Invite someone to collaborate.</p></div><button className="icon-button" onClick={() => setShareOpen(false)}><X size={19}/></button></div>
            <form onSubmit={shareDocument}>
              <label>Email address</label>
              <input type="email" required placeholder="colleague@example.com" value={shareEmail} onChange={(e) => setShareEmail(e.target.value)} />
              <label>Permission</label>
              <select value={permission} onChange={(e) => setPermission(e.target.value)}>
                <option value="editor">Editor — can edit</option>
                <option value="viewer">Viewer — read only</option>
              </select>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShareOpen(false)}>Cancel</button><button className="primary-button" type="submit"><Share2 size={16}/> Share</button></div>
            </form>
            <p className="demo-hint">Demo users: alex@example.com and sam@example.com. Switch accounts in the top bar to test access.</p>
          </div>
        </div>
      )}

      {message && <div className="toast">{message}</div>}
    </div>
  );
}
