# 🌿 NatureVista — Go Live Guide

## Your complete website is ready! Here's how to make it live on the internet.

---

## STEP 1: Set Up Free Hosting on Vercel (10 minutes)

### A. Create a GitHub Repository
1. Go to https://github.com and sign up (free)
2. Click **"New repository"**
3. Name it: `naturevista`
4. Set to **Public**, click **Create repository**

### B. Upload Your Files
Upload all these files to your repository:
```
naturevista/
├── index.html
├── package.json
├── vercel.json
├── public/
│   ├── css/style.css
│   └── js/
│       ├── products.js
│       └── main.js
└── backend/
    └── server.js
```

Or use GitHub Desktop app for easier upload.

### C. Deploy to Vercel
1. Go to https://vercel.com and sign up with GitHub (free)
2. Click **"Add New Project"**
3. Import your `naturevista` GitHub repository
4. Click **"Deploy"** — that's it!
5. Vercel gives you a free URL like: `naturevista.vercel.app` ✅

---

## STEP 2: Get Your Custom Domain (naturevista.in or .com)

### Buy a Domain (~₹800–1,500/year)
Recommended registrars for India:
- **GoDaddy.in** — https://www.godaddy.com/en-in
- **BigRock** — https://www.bigrock.in
- **Namecheap** — https://www.namecheap.com

Search for: `naturevista.in` or `naturevista.com`

### Connect Domain to Vercel (FREE)
1. In Vercel dashboard → Your project → **Settings** → **Domains**
2. Click **"Add Domain"**
3. Type your domain: `naturevista.in`
4. Vercel will show you DNS records to add

### Update DNS at Your Registrar
Add these records at your domain registrar (GoDaddy/BigRock):
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

Wait 10–30 minutes for DNS to propagate → Your site is LIVE! 🎉

---

## STEP 3: Submit to Google (SEO)

### Google Search Console
1. Go to https://search.google.com/search-console
2. Add your property (domain)
3. Verify ownership (Vercel makes this easy via DNS)
4. Submit sitemap: `https://naturevista.in/sitemap.xml`

### Google will index your site within 1–4 weeks

---

## STEP 4: Run Locally for Testing

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser at:
http://localhost:3000
```

---

## API Endpoints (Backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Server health check |
| GET | /api/products | Get all products |
| GET | /api/products?category=hair | Filter by category |
| GET | /api/products/:id | Get single product |
| POST | /api/newsletter | Subscribe to newsletter |
| POST | /api/contact | Submit contact form |
| POST | /api/orders | Create new order |
| GET | /api/orders/:id | Get order status |

---

## 🌿 Total Cost Summary

| Item | Cost |
|------|------|
| Vercel Hosting | FREE |
| Domain (.in) | ~₹800/year |
| SSL Certificate | FREE (auto) |
| **Total** | **~₹800/year** |

---

## Future Enhancements

- Connect MongoDB/PostgreSQL database for real data storage
- Add Razorpay/UPI payment gateway for real orders
- Add product images (Cloudinary for image hosting)
- Email notifications via SendGrid or Nodemailer
- Instagram shopping integration

---

Made with 🌿 — NatureVista
