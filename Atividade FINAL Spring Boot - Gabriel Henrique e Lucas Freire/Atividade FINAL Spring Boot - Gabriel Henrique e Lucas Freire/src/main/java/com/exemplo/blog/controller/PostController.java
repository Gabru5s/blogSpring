package com.exemplo.blog.controller;

import com.exemplo.blog.model.Post;
import com.exemplo.blog.repository.PostRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostRepository repository;

    public PostController(PostRepository repository) {

        this.repository = repository;
    }

    @GetMapping
    public List<Post> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Post> getById(@PathVariable Long id) {
        Optional<Post> p = repository.findById(id);
        return p.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> salvar(@Valid @RequestBody Post post, BindingResult br) {
        if (br.hasErrors()) {
            var errors = br.getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .collect(Collectors.toList());
            return ResponseEntity.badRequest().body(errors);
        }

        Post saved = repository.save(post);
        return ResponseEntity.ok("OK");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> alterar(@PathVariable Long id, @Valid @RequestBody Post post, BindingResult br) {
        if (br.hasErrors()) {
            var errors = br.getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .collect(Collectors.toList());
            return ResponseEntity.badRequest().body(errors);
        }
        return repository.findById(id).map(existing -> {
            existing.setTitulo(post.getTitulo());
            existing.setAutor(post.getAutor());
            existing.setData(post.getData());
            existing.setTexto(post.getTexto());
            repository.save(existing);
            return ResponseEntity.ok("OK");
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(@PathVariable Long id) {
        return repository.findById(id).map(existing -> {
            repository.deleteById(id);
            return ResponseEntity.ok("OK");
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
