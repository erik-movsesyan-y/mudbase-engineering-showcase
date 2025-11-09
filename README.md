# Mudbase — Engineering Showcase (Selected Work)

> ⚠️ This repository contains **selected, sanitized code samples** from my work on **Mudbase**.  
> It demonstrates my coding style across **frontend, backend, database, PDF export, real-time updates, and sharing**.  
> No proprietary business logic, secrets, or production configs are included.

---

## 🧾 Product Overview

**Mudbase** is a unique electronic system for **calculating and analyzing construction costs**. It enables **real-time** cost estimation using **two market-sourced databases** and an in-system **estimation tool**.  
Organizations contributing to the market in a given area provide and maintain pricing data.  
Teams can **generate estimates** and **share them with other organizations** via the website.  
The platform serves **construction, design, finance (banking/credit/insurance), supply**, and **contracting** companies.

- Live (context only): https://mudbase.am  
- No app install required for recipients viewing shared estimates

---

## 👤 Role & Responsibilities

**Full Stack Developer & Team Lead**

- Managed the full development cycle of the construction cost analysis system
- Designed **multi-role architecture** (builders, suppliers, developers, etc.)
- Implemented **PDF estimation tools**, **real-time** data flows, and a **sharing system**
- Led deployments and operations on **AWS** with CI hygiene and monitoring
- Coordinated tasks and delivery with **Atlassian/Trello**, Git workflow with **SmartGit**

---

## 🧰 Technologies & Tools

**Frontend:** React, Next.js, MUI, TypeScript  
**Backend:** Node.js, Express.js (and Next.js route handlers)  
**Auth & Email:** OAuth/Auth.js (design), Mailgun  
**Database:** MongoDB (Mongoose patterns & indexes)  
**Infra & Ops:** AWS, Linux  
**Collaboration:** Atlassian, Trello, SmartGit

---

## Key Features Demonstrated in This Repo

- **Estimation UI**: materials pickers, line items, totals (base, VAT, margin)
- **Two-database pricing model**: patterns for merging market data into estimates
- **Sharing system**: signed links for read-only access to estimates
- **PDF export**: server-side generation for printable estimates
- **Real-time updates**: Server-Sent Events (SSE) example for live totals/feeds
- **MongoDB modeling**: materials, suppliers, estimates; indexes for search & recency
- **MUI patterns**: themed components, accessible forms, data tables

> The code here is illustrative and minimal; it mirrors production patterns without exposing the actual business rules.
