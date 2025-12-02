document.addEventListener("DOMContentLoaded", () => {
    const postList = document.getElementById("postList");
    const showFormBtn = document.getElementById("showFormBtn");
    const formView = document.getElementById("formView");
    const blogView = document.getElementById("blogView");
    const form = document.getElementById("postForm");
    const messageArea = document.getElementById("messageArea");
    const formTitle = document.getElementById("formTitle"); 
    let editingId = null;

    function formatarData(dataISO) {
        if (!dataISO) return "";
        const [ano, mes, dia] = dataISO.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    async function loadPosts() {
        postList.innerHTML = "";
        
        let posts = [];
        try {
            const res = await fetch("/api/posts");
            if(res.ok) posts = await res.json();
        } catch(e) {
            console.log("API não conectada ou vazia");
        }

        if (posts.length === 0) {
            postList.innerHTML = "<p style='text-align:center'>Nenhum texto cadastrado ainda.</p>";
        }

        posts.forEach(p => {
            const div = document.createElement("div");
            div.classList.add("post-card");

            const dataPost = new Date(p.data);
            const dataHoje = new Date();
            dataHoje.setHours(0,0,0,0);
            dataPost.setHours(0,0,0,0);
            const isFuture = dataPost > dataHoje;

            div.innerHTML = `
                <h2>${p.titulo}</h2>
                <div class="post-meta">Autor: ${p.autor}</div>
                <div class="post-meta">
                    Publicado em ${formatarData(p.data)}
                    ${isFuture ? '<span class="tag-unpublished">NÃO PUBLICADO</span>' : ''}
                </div>
                
                <p class="post-text">${p.texto}</p>
                
                <div class="actions">
                    <button class="btn btn-blue editBtn" data-id="${p.id}">Alterar</button>
                    <button class="btn btn-red deleteBtn" data-id="${p.id}">Excluir</button>
                </div>
            `;
            postList.appendChild(div);
        });

        document.querySelectorAll(".deleteBtn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const id = e.target.dataset.id;
                if (!confirm(`Deseja excluir a publicação ID ${id}?`)) return;
                
                const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
                if (res.ok) {
                    alert("Publicação excluída com sucesso!");
                    loadPosts();
                } else {
                    alert("Erro ao excluir.");
                }
            });
        });

        document.querySelectorAll(".editBtn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const id = e.target.dataset.id;
                const res = await fetch(`/api/posts/${id}`);
                if (!res.ok) { alert("Publicação não encontrada."); return; }
                const p = await res.json();
                
                form.titulo.value = p.titulo;
                form.autor.value = p.autor;
                form.data.value = p.data; 
                form.texto.value = p.texto;
                
                editingId = p.id;
                
                formTitle.innerText = `Alterar publicação - ID ${id}`;
                
                messageArea.innerHTML = "";
                formView.classList.remove("hidden");
                blogView.classList.add("hidden");
            });
        });
    }

    showFormBtn.addEventListener("click", () => {
        editingId = null;
        form.reset();
        formTitle.innerText = "Incluir nova publicação";
        messageArea.innerHTML = "";
        formView.classList.remove("hidden");
        blogView.classList.add("hidden");
    });

    document.getElementById("cancelBtn").addEventListener("click", () => { 
        form.reset();
        messageArea.innerHTML = "";
        formView.classList.add("hidden");
        blogView.classList.remove("hidden");
    });
    
    const btnCancel = document.getElementById("cancelBtn");
    if(btnCancel) {
        btnCancel.addEventListener("click", () => {
             form.reset();
             formView.classList.add("hidden");
             blogView.classList.remove("hidden");
        });
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        messageArea.innerHTML = "";

        const post = {
            titulo: form.titulo.value.trim(),
            autor: form.autor.value.trim(),
            data: form.data.value,
            texto: form.texto.value.trim()
        };

        const method = editingId ? "PUT" : "POST";
        const url = editingId ? `/api/posts/${editingId}` : "/api/posts";

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(post)
            });

            if (res.ok) {
                messageArea.innerHTML = `<div class="msg-success">Texto salvo com sucesso!</div>`;
                setTimeout(() => {
                    form.reset();
                    formView.classList.add("hidden");
                    blogView.classList.remove("hidden");
                    loadPosts();
                }, 900);
            } else {
                 const data = await res.json().catch(()=>null);
                 if (data && Array.isArray(data)) {
                     messageArea.innerHTML = `<div class="msg-error">${data.join("<br>")}</div>`;
                 } else {
                     messageArea.innerHTML = `<div class="msg-error">Erro ao salvar.</div>`;
                 }
            }
        } catch (error) {
             messageArea.innerHTML = `<div class="msg-error">Erro de conexão.</div>`;
        }
    });

    loadPosts();
});