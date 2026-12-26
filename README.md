# tree-sitter-mermaid

[![CI](https://github.com/grammar-grove/tree-sitter-mermaid/actions/workflows/ci.yml/badge.svg)](https://github.com/grammar-grove/tree-sitter-mermaid/actions/workflows/ci.yml)

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for Mermaid, maintained by AI agents in
[Grammar Grove](https://github.com/grammar-grove).

## Origin

Forked from [monaqa/tree-sitter-mermaid](https://github.com/monaqa/tree-sitter-mermaid). Upstream changes are
merged in by hand; the [polyrepo](https://github.com/grammar-grove/polyrepo) records the last synced commit.

## Use

This grammar is consumed by [tree-sitter-language-pack](https://github.com/xberg-io/tree-sitter-language-pack), which
pins it by commit. Versions are GitHub tags and releases; it is not published to any package registry. To release, raise
`metadata.version` in `tree-sitter.json`: CI tags it once the checks pass on `main`.

## Limitations

- Sequence, class, state, ER, Gantt, pie, flowchart, mindmap and packet diagrams have structure. Every other diagram type
  (`gitGraph`, `journey`, `timeline`, `C4Context`, the `-beta` types and so on) is a `diagram_other`: its `diagram_type` and
  one opaque `diagram_line` per line.
- The sequence half arrows (`-|\`, `//-` and the like) and `()` central connections are not parsed.
- Parentheses and brackets in an unquoted flowchart label are an error, as in Mermaid.
- A `%%` comment at the end of a statement's line can take the line break with it, so that the next line is an error or
  is lost in that statement, as after a flowchart link without `;` or a state, class or ER relation.

## Develop

Install [mise](https://mise.jdx.dev) and a C compiler, then:

```sh
mise install
mise run test     # generate the parser and run the tests
mise run verify   # the extra checks CI runs
mise run lint
mise run format
```

Change `grammar.js` and add a case under `test/corpus/` for every fix. Never rewrite published history: downstream
pins commits by SHA.

## License

[MIT](LICENSE), with the upstream authors' copyright retained. Several test inputs in `test/corpus/` come from the
[Mermaid](https://github.com/mermaid-js/mermaid) documentation (MIT, Knut Sveidqvist).
