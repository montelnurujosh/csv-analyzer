# Smart CSV Analyzer

A powerful React-based web application that transforms CSV data analysis with AI-powered insights and interactive visualizations. Upload your CSV files and unlock intelligent data exploration capabilities with automated analysis, dynamic charts, and natural language querying.

## Author

[Joshua Nuru](https://github.com/montelnurujosh)

## Live Site

[View Live Demo](https://csv-analyzer-nine.vercel.app/)

## ✨ Features

- **📁 Smart File Upload**: Drag & drop CSV files with instant parsing and validation
- **📊 AI-Powered Insights**: Automated data analysis with intelligent summaries and key findings
- **📈 Interactive Visualizations**: Multiple chart types (Bar, Line, Histogram, Pie) with dynamic switching
- **🤖 Intelligent Q&A**: Ask questions about your data in natural language and get instant answers
- **📋 Data Preview**: Clean table view with first 5 rows and column statistics
- **🎨 Modern UI**: Beautiful gradient design with responsive layout and smooth animations
- **⚡ Fast Performance**: Built with Vite for lightning-fast development and builds
- **🔧 Developer-Friendly**: ESLint configuration and optimized build process

## 🛠 Tech Stack

- **Frontend:** React 19, Vite
- **Styling:** Tailwind CSS 4.1
- **Charts:** Recharts
- **CSV Parsing:** PapaParse
- **Icons:** Lucide React
- **Build Tool:** Vite 7.1
- **Package Manager:** npm

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd csv-analyzer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 🚀 Usage

1. **Upload Your Data**: Click the "Upload CSV" button or drag & drop your CSV file onto the interface
2. **Explore Your Data**: View the parsed data in a clean table format with the first 5 rows displayed
3. **AI Insights**: Get automated analysis with key statistics, data types, and intelligent summaries
4. **Visualize**: Switch between different chart types (Bar, Line, Histogram, Pie) to explore patterns
5. **Ask Questions**: Use the Q&A section to ask natural language questions about your data
6. **Export & Share**: Built-in production build ready for deployment

## 📊 Sample Questions You Can Ask

- "What's the average price?"
- "What are the top categories?"
- "How many rows does my data have?"
- "What's the maximum value in column X?"
- "Show me missing data statistics"

## 📜 Scripts

- `npm run dev` - Start development server at `http://localhost:5173`
- `npm run build` - Build for production (output in `dist/` folder)
- `npm run lint` - Run ESLint for code quality checks
- `npm run preview` - Preview production build locally

## 🚀 Deployment

### Vercel (Recommended)
1. Install Vercel CLI: `npm install -g vercel`
2. Login: `vercel login`
3. Deploy: `vercel`
4. Follow the prompts to deploy your app

### Netlify
1. Build the project: `npm run build`
2. Upload the `dist/` folder to Netlify
3. Your app will be live instantly

### GitHub Pages
1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to package.json scripts: `"deploy": "gh-pages -d dist"`
3. Build and deploy: `npm run build && npm run deploy`

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and commit: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow the existing code style
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with ❤️ using React and modern web technologies
- Special thanks to the open-source community
- Icons by [Lucide React](https://lucide.dev/)
- Charts powered by [Recharts](https://recharts.org/)
