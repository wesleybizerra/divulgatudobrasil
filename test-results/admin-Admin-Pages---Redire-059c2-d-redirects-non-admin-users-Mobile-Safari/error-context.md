# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin.spec.ts >> Admin Pages - Redirect Non-Admin Users >> Admin dashboard redirects non-admin users
- Location: e2e\admin.spec.ts:18:3

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - generic [ref=f1e6]:
      - generic [ref=f1e7]:
        - button [ref=f1e8]
        - link "DBB" [ref=f1e10]:
          - /url: ""
      - generic [ref=f1e13]:
        - button "Alternar tema" [ref=f1e14]
        - link "Divulgar" [ref=f1e18]:
          - /url: divulgar
  - generic [ref=f1e21]:
    - complementary [ref=f1e22]:
      - heading "DBB" [level=2] [ref=f1e31]
      - navigation [ref=f1e32]:
        - generic [ref=f1e33]:
          - link "Início" [ref=f1e34]:
            - /url: ""
          - link "Feed" [ref=f1e35]:
            - /url: feed
          - link "Categorias" [ref=f1e36]:
            - /url: categorias
          - link "Dashboard" [ref=f1e37]:
            - /url: dashboard
          - link "Admin" [ref=f1e38]:
            - /url: admin
      - button "Fechar" [ref=f1e40]
    - main [ref=f1e43]
  - contentinfo [ref=f1e44]:
    - generic [ref=f1e45]:
      - generic [ref=f1e46]:
        - generic [ref=f1e47]:
          - link "DBB DivulgaTudo Brasil" [ref=f1e48]:
            - /url: ""
            - generic [ref=f1e49]: DBB
            - generic [ref=f1e51]: DivulgaTudo Brasil
          - paragraph [ref=f1e52]: Seu trabalho merece ser visto pelo mundo. A plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos.
          - generic [ref=f1e53]:
            - link "Facebook" [ref=f1e54]:
              - /url: https://facebook.com/divulgatudobrasil
            - link "Twitter" [ref=f1e57]:
              - /url: https://twitter.com/divulgatudobr
            - link "Instagram" [ref=f1e60]:
              - /url: https://instagram.com/divulgatudobrasil
            - link "YouTube" [ref=f1e64]:
              - /url: https://youtube.com/@divulgatudobrasil
            - link "GitHub" [ref=f1e68]:
              - /url: https://github.com/divulgatudobrasil
            - link "E-mail" [ref=f1e72]:
              - /url: mailto:contato@divulgatudobrasil.com.br
        - generic [ref=f1e76]:
          - heading "Plataforma" [level=3] [ref=f1e77]
          - list [ref=f1e78]:
            - listitem [ref=f1e79]:
              - link "Como funciona" [ref=f1e80]:
                - /url: como-funciona
            - listitem [ref=f1e81]:
              - link "Categorias" [ref=f1e82]:
                - /url: categorias
            - listitem [ref=f1e83]:
              - link "Criadores em destaque" [ref=f1e84]:
                - /url: criadores
            - listitem [ref=f1e85]:
              - link "Estatísticas" [ref=f1e86]:
                - /url: estatisticas
            - listitem [ref=f1e87]:
              - link "API" [ref=f1e88]:
                - /url: api
        - generic [ref=f1e89]:
          - heading "Empresa" [level=3] [ref=f1e90]
          - list [ref=f1e91]:
            - listitem [ref=f1e92]:
              - link "Sobre nós" [ref=f1e93]:
                - /url: sobre
            - listitem [ref=f1e94]:
              - link "Carreiras" [ref=f1e95]:
                - /url: carreiras
            - listitem [ref=f1e96]:
              - link "Imprensa" [ref=f1e97]:
                - /url: imprensa
            - listitem [ref=f1e98]:
              - link "Blog" [ref=f1e99]:
                - /url: blog
            - listitem [ref=f1e100]:
              - link "Parcerias" [ref=f1e101]:
                - /url: parcerias
        - generic [ref=f1e102]:
          - heading "Suporte" [level=3] [ref=f1e103]
          - list [ref=f1e104]:
            - listitem [ref=f1e105]:
              - link "Central de ajuda" [ref=f1e106]:
                - /url: ajuda
            - listitem [ref=f1e107]:
              - link "Contato" [ref=f1e108]:
                - /url: contato
            - listitem [ref=f1e109]:
              - link "Denúncias" [ref=f1e110]:
                - /url: denuncias
            - listitem [ref=f1e111]:
              - link "Status do sistema" [ref=f1e112]:
                - /url: status
            - listitem [ref=f1e113]:
              - link "Feedback" [ref=f1e114]:
                - /url: feedback
        - generic [ref=f1e115]:
          - heading "Legal" [level=3] [ref=f1e116]
          - list [ref=f1e117]:
            - listitem [ref=f1e118]:
              - link "Termos de uso" [ref=f1e119]:
                - /url: termos
            - listitem [ref=f1e120]:
              - link "Política de privacidade" [ref=f1e121]:
                - /url: privacidade
            - listitem [ref=f1e122]:
              - link "Regras da comunidade" [ref=f1e123]:
                - /url: regras
            - listitem [ref=f1e124]:
              - link "Direitos autorais" [ref=f1e125]:
                - /url: direitos-autorais
            - listitem [ref=f1e126]:
              - link "LGPD" [ref=f1e127]:
                - /url: lgpd
      - generic [ref=f1e129]:
        - paragraph [ref=f1e130]: © 2026 DivulgaTudo Brasil. Todos os direitos reservados.
        - generic [ref=f1e131]:
          - generic [ref=f1e132]: Seguro
          - generic [ref=f1e136]: Brasil
          - generic [ref=f1e141]: Feito com carinho
```