---
topic: Programming
subtopic: Rust
---
# Ownership

Each value has a single **owner**.

```rust
let s = String::from("hi");
let t = s; // s moved
```
