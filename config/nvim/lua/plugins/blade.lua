-- Blade syntax highlighting. nvim already detects ft=blade for *.blade.php,
-- but ships no syntax/blade.vim; this plugin provides it (HTML + PHP + @directives).
-- ponytail: regex syntax, not treesitter — the blade TS parser is third-party and
-- needs manual parser+injection setup. Swap if you need TS textobjects in blade.
return {
  { "jwalton512/vim-blade", ft = "blade" },
}
