<h1 align="center">Mert Ağralı</h1>
<p align="center"><b>Back-End Developer · .NET | ASP.NET Core | SQL Server</b></p>

<p align="center">
Management Information Systems student at Istanbul Nişantaşı University (graduating June 2027) and a back-end developer focused on the .NET ecosystem.
I care about clean architecture, readable code and shipping things people actually use — from enterprise-grade REST APIs to
<a href="https://developercarrerai.com">DeveloperCareerAI</a>, an AI career platform I designed, built and shipped end to end on my own.
</p>

<p align="center">
  <a href="https://developercarrerai.com" target="_blank">
    <img src="https://img.shields.io/badge/DeveloperCareerAI-4285F4?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Website"/></a>
  <a href="https://www.linkedin.com/in/mertagrali/" target="_blank">
    <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"/></a>
  <a href="mailto:mmertagrali@gmail.com">
    <img src="https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email"/></a>
</p>

<p align="center">
  <a href="https://github.com/mertagralii?tab=followers">
    <img alt="followers" title="Follow me on GitHub" src="https://custom-icon-badges.demolab.com/github/followers/mertagralii?color=236ad3&labelColor=1155ba&style=for-the-badge&logo=person-add&label=Follow&logoColor=white"/></a>
  <a href="https://github.com/mertagralii?tab=repositories&sort=stargazers">
    <img alt="total stars" title="Total stars on GitHub" src="https://custom-icon-badges.demolab.com/github/stars/mertagralii?color=55960c&style=for-the-badge&labelColor=488207&logo=star"/></a>
  <img alt="Profile Views" src="https://komarev.com/ghpvc/?username=mertagralii&color=blueviolet&style=for-the-badge&label=Profile+Views"/>
</p>

---

## 🚀 What I'm building — DeveloperCareerAI

**[developercarrerai.com](https://developercarrerai.com)** — an AI-powered career platform for software developers, designed, built and shipped solo since January 2026.

Instead of a single "ask the AI" box, multiple AI agents acting as an **HR specialist** and a **team lead** review your CV together and hand you a straight answer: what is strong, what is missing, what to fix.

| | |
|---|---|
| 📄 **CV analysis** | ATS-compatible scoring, rewriting and PDF generation |
| 🎯 **Company-specific optimization** | Tailors your CV to a given role and company, backed by live web research |
| 🐙 **GitHub analysis** | Reviews your profile and suggests projects that actually move you forward |
| 💳 **Pay-as-you-go** | No subscription, saved CVs stay accessible |

**Stack:** ASP.NET Core 9 MVC (3-layer: MVC → Business → Data) · EF Core · SQL Server · ASP.NET Identity (Guid-based) · Hangfire · SignalR · AWS S3 · Semantic Kernel + Claude API · Docker

**Engineering highlights**

- **Multi-agent AI orchestration** — persona agents (HR, Team Lead, Synthesizer, Author, Reviewer) run over Semantic Kernel with per-persona model routing and token-usage tracking
- **Async by design** — every long-running AI job goes through Hangfire with its own DI scope, then reports back to the user over SignalR; controllers never await an AI call
- **Security & compliance** — AES-GCM field-level encryption on personal data, an EF Core `SaveChanges` interceptor for audit columns and soft-delete, IP tracking, per-endpoint rate limiting and a global exception middleware
- **Real billing** — every AI call produces a token transaction and a balance transaction with automatic refund on failure; LemonSqueezy webhooks handle top-ups

---

## 💼 Experience

| Role | Company | Period |
|---|---|---|
| Software Developer (Intern) | **Guided Istanbul Tours** | Jul 2026 – Aug 2026 |
| Software Developer (Intern) | **Odak Yazılım** | Jun 2025 – Oct 2025 |
| Back-End Software Expertise | **Acunmedya Akademi** | Nov 2024 – Jun 2025 |

At Guided Istanbul Tours I shipped assigned features end to end, audited the existing codebase for security issues (missing authorization checks, unprotected endpoints), reported them to the team and helped close them.
At Odak Yazılım I contributed to **Verimup**, a business management platform, using .NET and MSSQL.

---

## 📌 Featured Projects

| Project | What it is | Stack |
|---|---|---|
| **[ShopFlow](https://github.com/mertagralii/ShopFlow)** | Enterprise-grade e-commerce backend API built on Clean Architecture | .NET 10 · CQRS/MediatR · EF Core · FluentValidation · SQL Server |
| **[seo-butler](https://github.com/mertagralii/seo-butler)** | An SEO & GEO agency inside Claude Code — does the technical SEO work behind an approval gate, verifies it on the deployed site and reports back a month later | JavaScript · Claude Code Plugin · JSON-LD |
| **[fal.ai-butler](https://github.com/mertagralii/fal.ai-butler)** | Claude Code plugin that builds an ad-video campaign from your own project | JavaScript · fal.ai · Claude Code Plugin |
| **[NetCoreAI](https://github.com/mertagralii/NetCoreAI)** | AI integrations in .NET: OpenAI, DALL·E, Tesseract OCR, Google Cloud Vision | ASP.NET Core · OpenAI API |
| **[InsureYouAI](https://github.com/mertagralii/InsureYouAI)** | AI-supported insurance management platform | ASP.NET Core · SQL Server |
| **[CleanArchitectureTodoProject](https://github.com/mertagralii/CleanArchitectureTodoProject)** | Reference implementation of the Clean Architecture pattern | .NET · EF Core |

---

## 🛠️ Tech Stack

**Back-End**

![C#](https://img.shields.io/badge/C%23-239120?style=for-the-badge&logo=c-sharp&logoColor=white)
![.NET](https://img.shields.io/badge/.NET-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![Entity Framework Core](https://img.shields.io/badge/EF_Core-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![Dapper](https://img.shields.io/badge/Dapper-C71D23?style=for-the-badge&logo=nuget&logoColor=white)
![REST API](https://img.shields.io/badge/REST_API-009688?style=for-the-badge&logo=fastapi&logoColor=white)

**Architecture & Practices**

![Clean Architecture](https://img.shields.io/badge/Clean_Architecture-2F4F4F?style=for-the-badge&logo=buffer&logoColor=white)
![CQRS](https://img.shields.io/badge/CQRS_/_MediatR-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![OOP](https://img.shields.io/badge/OOP-4B8BBE?style=for-the-badge&logo=abstract&logoColor=white)
![SOLID](https://img.shields.io/badge/SOLID-000000?style=for-the-badge&logo=solid&logoColor=white)
![MVC](https://img.shields.io/badge/MVC-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![Dependency Injection](https://img.shields.io/badge/Dependency_Injection-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)

**Data & Auth**

![SQL Server](https://img.shields.io/badge/MS_SQL_Server-CC2927?style=for-the-badge&logo=microsoft-sql-server&logoColor=white)
![LINQ](https://img.shields.io/badge/LINQ-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![Identity](https://img.shields.io/badge/Identity_&_JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![AutoMapper](https://img.shields.io/badge/AutoMapper-BE0028?style=for-the-badge&logo=automattic&logoColor=white)
![FluentValidation](https://img.shields.io/badge/FluentValidation-4CAF50?style=for-the-badge&logo=checkmarx&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)

**AI & Agentic Development**

![Claude Code](https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=anthropic&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-000000?style=for-the-badge&logo=modelcontextprotocol&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI_API-412991?style=for-the-badge&logo=openai&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)

**Front-End & Tools**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![Visual Studio](https://img.shields.io/badge/Visual_Studio-5C2D91?style=for-the-badge&logo=visual-studio&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white)

---

## 📈 GitHub Statistics

<p align="center">
  <img width="49%" src="https://github-readme-streak-stats.herokuapp.com/?user=mertagralii&theme=tokyonight&hide_border=true" alt="GitHub Streak"/>
  <img width="49%" src="https://github-readme-stats.vercel.app/api/top-langs/?username=mertagralii&layout=compact&langs_count=8&theme=tokyonight&hide_border=true" alt="Top Languages"/>
</p>

---

<div align="center">

### 💡 *"Clean code always looks like it was written by someone who cares."* — Robert C. Martin

📫 **[mmertagrali@gmail.com](mailto:mmertagrali@gmail.com)** · **[linkedin.com/in/mertagrali](https://www.linkedin.com/in/mertagrali/)**

</div>
