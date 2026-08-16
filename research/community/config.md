# Конфиг исследования community

```yaml
named_cards: true           # vault: именные карточки участников (internal-only)
anonymize_authors: false    # в vault — живые имена; в офере/site — нет
max_quote_chars: 180        # для публичных/продуктовых цитат (site, implications)
raw_dir: research/community/raw/
vault_dir: research/community/vault/
ignore_git_raw: true
# Firewall: имена участников и имена из их сообщений — только vault.
# Никогда не копировать в site/, fixtures/, data/, site/data/, демо-древо.
forbid_in_demo_tree: true
forbid_names_on_site: true
```

**Граница:** vault помнит, с кем говорить и кто что сказал. Экспериментальный сайт и демо-граф — без этих ФИО и чужих родов.

Положите файл(ы) экспорта в `research/community/raw/` и создайте задачу в `exchange/inbox/` с `to: community-research`.
