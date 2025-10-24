import React, { useState } from 'react';
import { Upload, BarChart3, MessageSquare, AlertCircle, TrendingUp, Sparkles, Database, Brain } from 'lucide-react';
import Papa from 'papaparse';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#f43f5e', '#3b82f6'];

export default function SmartCSVAnalyzer() {
  const [data, setData] = useState(null);
  const [preview, setPreview] = useState([]);
  const [insights, setInsights] = useState(null);
  const [visualizations, setVisualizations] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [qaLoading, setQaLoading] = useState(false);
  const [chartType, setChartType] = useState('bar'); // 'bar', 'line', 'histogram', 'pie'

  const answerQuestion = async () => {
    if (!question.trim()) return;

    setQaLoading(true);

    // Simple Q&A logic based on data analysis
    const questionLower = question.toLowerCase();
    let response = "";
    let chartData = null;

    // Add a small delay to simulate processing for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    // Basic question patterns
    if (questionLower.includes('average') || questionLower.includes('mean')) {
      const numericCols = insights.columns.filter(c => c.type === 'numeric');
      if (numericCols.length > 0) {
        const col = numericCols.find(c => questionLower.includes(c.name.toLowerCase())) || numericCols[0];
        response = `The average ${col.name} is ${col.mean.toFixed(2)}.`;
        chartData = {
          title: `${col.name} Distribution`,
          data: generateVisualizations(data, [col])[0]?.data || [],
          dataType: 'numeric',
          column: col
        };
      }
    } else if (questionLower.includes('total') || questionLower.includes('count') || questionLower.includes('how many')) {
      if (questionLower.includes('row')) {
        response = `Your dataset contains ${insights.rowCount.toLocaleString()} total rows.`;
      } else if (questionLower.includes('column')) {
        response = `Your dataset has ${insights.columnCount} columns.`;
      } else {
        const categoricalCols = insights.columns.filter(c => c.type === 'categorical');
        if (categoricalCols.length > 0) {
          const col = categoricalCols.find(c => questionLower.includes(c.name.toLowerCase())) || categoricalCols[0];
          response = `The ${col.name} column has ${col.unique} unique values and ${col.count} total entries.`;
          chartData = {
            title: `Top Values in ${col.name}`,
            data: col.topValues.map(([name, value]) => ({ name, value })),
            dataType: 'categorical',
            column: col
          };
        }
      }
    } else if (questionLower.includes('maximum') || questionLower.includes('max') || questionLower.includes('highest')) {
      const numericCols = insights.columns.filter(c => c.type === 'numeric');
      if (numericCols.length > 0) {
        const col = numericCols.find(c => questionLower.includes(c.name.toLowerCase())) || numericCols[0];
        response = `The highest ${col.name} value is ${col.max}.`;
      }
    } else if (questionLower.includes('minimum') || questionLower.includes('min') || questionLower.includes('lowest')) {
      const numericCols = insights.columns.filter(c => c.type === 'numeric');
      if (numericCols.length > 0) {
        const col = numericCols.find(c => questionLower.includes(c.name.toLowerCase())) || numericCols[0];
        response = `The lowest ${col.name} value is ${col.min}.`;
      }
    } else if (questionLower.includes('top') || questionLower.includes('most common') || questionLower.includes('frequent')) {
      const categoricalCols = insights.columns.filter(c => c.type === 'categorical');
      if (categoricalCols.length > 0) {
        const col = categoricalCols.find(c => questionLower.includes(c.name.toLowerCase())) || categoricalCols[0];
        if (col.topValues.length > 0) {
          const [topValue, count] = col.topValues[0];
          response = `The most common ${col.name} is "${topValue}" appearing ${count} times.`;
          chartData = {
            title: `Top Values in ${col.name}`,
            data: col.topValues.slice(0, 5).map(([name, value]) => ({ name, value })),
            dataType: 'categorical',
            column: col
          };
        }
      }
    } else if (questionLower.includes('missing') || questionLower.includes('null') || questionLower.includes('empty')) {
      const colsWithMissing = insights.columns.filter(c => c.missing > 0);
      if (colsWithMissing.length > 0) {
        const mostMissing = colsWithMissing.reduce((a, b) => (a.missing > b.missing ? a : b));
        response = `Column "${mostMissing.name}" has the most missing values (${mostMissing.missing}).`;
      } else {
        response = "Great! Your dataset has no missing values.";
      }
    } else {
      // Default response for unrecognized questions
      response = `I can help you analyze your data! Try asking about averages, totals, maximum/minimum values, top categories, or missing data. For example: "What's the average price?" or "What are the top categories?"`;
    }

    setAnswer({
      text: response,
      chart: chartData
    });

    setQaLoading(false);
  };

  const analyzeColumn = (col, values) => {
    const nonNull = values.filter(v => v !== null && v !== undefined && v !== '');
    const missing = values.length - nonNull.length;
    
    const numericValues = nonNull.map(v => parseFloat(v)).filter(v => !isNaN(v));
    const isNumeric = numericValues.length > nonNull.length * 0.8;
    
    if (isNumeric && numericValues.length > 0) {
      const sorted = [...numericValues].sort((a, b) => a - b);
      return {
        name: col,
        type: 'numeric',
        missing,
        count: nonNull.length,
        min: Math.min(...numericValues),
        max: Math.max(...numericValues),
        mean: numericValues.reduce((a, b) => a + b, 0) / numericValues.length,
        median: sorted[Math.floor(sorted.length / 2)]
      };
    }
    
    const counts = {};
    nonNull.forEach(v => {
      counts[v] = (counts[v] || 0) + 1;
    });
    const uniqueCount = Object.keys(counts).length;
    const topValues = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10); // show up to 10 categories now
    
    return {
      name: col,
      type: 'categorical',
      missing,
      count: nonNull.length,
      unique: uniqueCount,
      topValues
    };
  };

  // Generate visualizations based on column types and user preferences
  const generateVisualizations = (parsedData, columnInsights) => {
    const vizList = [];

    columnInsights.forEach(col => {
      if (col.type === 'numeric') {
        // For numeric columns, create histogram data
        const values = parsedData.map(row => parseFloat(row[col.name])).filter(v => !isNaN(v));
        if (values.length === 0) return;

        const bins = 10;
        const min = Math.min(...values);
        const max = Math.max(...values);
        const binSize = (max - min) / bins;

        const histogramData = Array(bins).fill(0).map((_, i) => ({
          range: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
          count: 0,
          value: 0 // For line chart compatibility
        }));

        values.forEach(v => {
          const binIndex = Math.min(Math.floor((v - min) / binSize), bins - 1);
          histogramData[binIndex].count++;
          histogramData[binIndex].value = histogramData[binIndex].count;
        });

        vizList.push({
          id: `numeric-${col.name}`,
          type: 'histogram',
          title: `Distribution of ${col.name}`,
          data: histogramData,
          column: col,
          dataType: 'numeric'
        });
      } else if (col.type === 'categorical' && col.unique <= 20) {
        // For categorical columns, create bar chart data
        vizList.push({
          id: `categorical-${col.name}`,
          type: 'bar',
          title: `Top Values in ${col.name}`,
          data: col.topValues.map(([name, value]) => ({ name, value, count: value })),
          column: col,
          dataType: 'categorical'
        });
      }
    });

    // Add line chart for numeric trends (first numeric column)
    const numericCols = columnInsights.filter(c => c.type === 'numeric');
    if (numericCols.length > 0 && parsedData.length > 0) {
      const lineData = parsedData.slice(0, Math.min(50, parsedData.length)).map((row, i) => ({
        index: i + 1,
        [numericCols[0].name]: parseFloat(row[numericCols[0].name]) || 0
      }));

      vizList.push({
        id: `trend-${numericCols[0].name}`,
        type: 'line',
        title: `${numericCols[0].name} Trend (First ${Math.min(50, parsedData.length)} Rows)`,
        data: lineData,
        xKey: 'index',
        yKey: numericCols[0].name,
        column: numericCols[0],
        dataType: 'numeric'
      });
    }

    return vizList.slice(0, 3); // Limit to 3 visualizations
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if the file is a CSV
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please upload a CSV file only.');
      return;
    }

    setLoading(true);
    setAnswer(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (results) => {
        const parsedData = results.data;
        setData(parsedData);
        setPreview(parsedData.slice(0, 5));

        const columns = Object.keys(parsedData[0] || {});
        const columnInsights = columns.map(col => {
          const values = parsedData.map(row => row[col]);
          return analyzeColumn(col, values);
        });

        setInsights({
          rowCount: parsedData.length,
          columnCount: columns.length,
          columns: columnInsights
        });

        const vizs = generateVisualizations(parsedData, columnInsights);
        setVisualizations(vizs);

        // Ensure loading is visible for at least 1 second
        setTimeout(() => {
          setLoading(false);
        }, 1000);
      },
      error: (error) => {
        alert('Error parsing CSV: ' + error.message);
        setLoading(false);
      }
    });
  };

  // Transform data based on selected chart type
  const transformDataForChart = (viz, targetChartType) => {
    const { data, dataType, column } = viz;

    switch (targetChartType) {
      case 'bar':
        if (dataType === 'categorical') {
          return data; // Already in correct format: [{name, value}]
        } else if (dataType === 'numeric') {
          // For numeric data, create bars for each data point
          return data.slice(0, 20).map((item, index) => ({
            name: item.range || `Item ${index + 1}`,
            value: item.count || item.value || 0
          }));
        }
        return data;

      case 'line':
        if (dataType === 'numeric') {
          return data; // Already in correct format: [{index, columnName}]
        } else if (dataType === 'categorical') {
          // Convert categorical to line data
          return data.map((item, index) => ({
            index: index + 1,
            [column?.name || 'value']: item.value
          }));
        }
        return data;

      case 'histogram':
        if (dataType === 'numeric') {
          return data; // Already in correct format: [{range, count}]
        } else if (dataType === 'categorical') {
          // Create histogram from categorical frequencies
          return data.slice(0, 10).map((item, index) => ({
            range: item.name,
            count: item.value,
            value: item.value
          }));
        }
        return data;

      case 'pie':
        // Pie charts work with both data types
        if (dataType === 'categorical') {
          return data; // Already in correct format: [{name, value}]
        } else if (dataType === 'numeric') {
          // For numeric data, create pie slices from histogram bins
          return data.slice(0, 8).map(item => ({
            name: item.range || `Range ${item.range}`,
            value: item.count || item.value || 0
          }));
        }
        return data;

      default:
        return data;
    }
  };

  // Render chart based on user-selected chart type
  const renderChart = (viz) => {
    // Transform data for the selected chart type
    const transformedData = transformDataForChart(viz, chartType);

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={transformedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17, 24, 39, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Bar
                dataKey="value"
                fill="url(#barGradient)"
                radius={[8, 8, 0, 0]}
              />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#ec4899" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        );

      case 'histogram':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={transformedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
              <XAxis
                dataKey="range"
                angle={-45}
                textAnchor="end"
                height={80}
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17, 24, 39, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Bar dataKey="count" fill="url(#histogramGradient)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="histogramGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={transformedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
              <XAxis
                dataKey="index"
                stroke="#9ca3af"
                fontSize={12}
              />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17, 24, 39, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey={viz.column?.name || 'value'}
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ fill: '#ec4899', r: 5 }}
                activeDot={{ r: 8, fill: '#ec4899' }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                dataKey="value"
                data={transformedData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
              >
                {transformedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17, 24, 39, 0.95)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <p>No chart available for this data type</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-4 md:p-8">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-2000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 mb-6 transform hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center gap-4 mb-2">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-75 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-xl">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                Smart CSV Analyzer
              </h1>
              <p className="text-gray-300 text-sm mt-1 max-w-md">
                Upload your CSV files and unlock powerful insights with AI-powered analysis, interactive visualizations, and intelligent Q&A capabilities. Transform raw data into actionable knowledge in seconds.
              </p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 mb-6">
          <label className="relative flex items-center justify-center w-full px-6 py-12 border-2 border-dashed border-purple-400/50 rounded-xl cursor-pointer group hover:border-purple-400 hover:bg-white/5 transition-all duration-300">
            <div className="text-center">
              <div className="relative inline-block mb-4">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <div className="relative bg-gradient-to-r from-purple-500/20 to-pink-500/20 p-6 rounded-full border border-purple-400/30">
                  <Upload className="w-12 h-12 text-purple-300 group-hover:text-purple-200 transition-colors" />
                </div>
              </div>
              <span className="block text-xl font-semibold text-white mb-2">Drop your CSV here</span>
              <p className="text-gray-400 text-sm">or click to browse your files</p>
            </div>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {loading && (
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-12 mb-6">
            <div className="text-center">
              <div className="relative inline-block mb-4">
                <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
                <Sparkles className="w-8 h-8 text-purple-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <p className="text-xl text-white font-medium">Analyzing your data...</p>
              <p className="text-gray-400 mt-2">This won't take long</p>
            </div>
          </div>
        )}

        {/* Preview Section */}
        {preview.length > 0 && (
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 mb-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-6 h-6 text-pink-400" />
              <h2 className="text-2xl font-bold text-white">Data Preview</h2>
              <span className="text-sm text-gray-400 ml-auto">First 5 rows</span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="min-w-full divide-y divide-white/10">
                <thead className="bg-white/5">
                  <tr>
                    {Object.keys(preview[0]).map((key) => (
                      <th key={key} className="px-4 py-3 text-left text-xs font-semibold text-purple-300 uppercase tracking-wider">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {preview.map((row, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">
                          {val || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Insights Section */}
        {insights && (
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 mb-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <Brain className="w-6 h-6 text-green-400" />
              <h2 className="text-2xl font-bold text-white">AI Insights</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <div className="relative backdrop-blur-xl bg-white/10 border border-white/20 p-6 rounded-xl">
                  <TrendingUp className="w-8 h-8 text-purple-400 mb-2" />
                  <p className="text-sm text-gray-400">Total Rows</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {insights.rowCount.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <div className="relative backdrop-blur-xl bg-white/10 border border-white/20 p-6 rounded-xl">
                  <Database className="w-8 h-8 text-blue-400 mb-2" />
                  <p className="text-sm text-gray-400">Total Columns</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {insights.columnCount}
                  </p>
                </div>
              </div>
            </div>

            {/* AI Summary inside AI Insights */}
            <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 mb-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-6 h-6 text-yellow-400" />
                <h3 className="text-xl font-bold text-white">AI Summary</h3>
              </div>

              <div className="space-y-3 text-gray-300 leading-relaxed">
                <p>
                  📊 <span className="text-purple-300 font-semibold">Your dataset has {insights.rowCount.toLocaleString()} rows </span>
                  and <span className="text-pink-300 font-semibold">{insights.columnCount} columns</span>.
                </p>

                {(() => {
                  const numericCols = insights.columns.filter(c => c.type === 'numeric');
                  if (numericCols.length > 0) {
                    const topMean = numericCols.reduce((a, b) => (a.mean > b.mean ? a : b));
                    return (
                      <p>
                        💡 The column <span className="text-blue-300 font-semibold">{topMean.name} </span>
                        has the <span className="text-green-300 font-semibold">highest average</span> value
                        ({topMean.mean.toFixed(2)}).
                      </p>
                    );
                  }
                })()}

                {(() => {
                  const missingCols = insights.columns.filter(c => c.missing > 0);
                  if (missingCols.length > 0) {
                    const mostMissing = missingCols.reduce((a, b) => (a.missing > b.missing ? a : b));
                    return (
                      <p>
                        ⚠️ Column <span className="text-red-300 font-semibold">{mostMissing.name}</span>
                        has the most missing values ({mostMissing.missing}).
                      </p>
                    );
                  }
                })()}

                {(() => {
                  const categorical = insights.columns.filter(c => c.type === 'categorical' && c.topValues?.length > 0);
                  if (categorical.length > 0) {
                    const sample = categorical[0];
                    return (
                      <p>
                        🔍 The most common <span className="text-purple-300 font-semibold">{sample.name}</span> value is
                        <span className="text-yellow-300 font-semibold"> "{sample.topValues[0][0]}" </span>
                        appearing {sample.topValues[0][1]} times.
                      </p>
                    );
                  }
                })()}
              </div>
            </div>

            <div className="space-y-3">
              {insights.columns.map((col, i) => (
                <div key={i} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-all duration-300 hover:border-purple-400/30">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-white text-lg">{col.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      col.type === 'numeric' 
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-400/30' 
                        : 'bg-pink-500/20 text-pink-300 border border-pink-400/30'
                    }`}>
                      {col.type}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="bg-white/5 rounded-lg p-2">
                      <span className="text-gray-400 block text-xs">Count</span>
                      <span className="text-white font-medium">{col.count}</span>
                    </div>
                    
                    {col.missing > 0 && (
                      <div className="bg-red-500/10 rounded-lg p-2 border border-red-400/20">
                        <span className="text-gray-400 block text-xs">Missing</span>
                        <span className="text-red-400 font-medium">{col.missing}</span>
                      </div>
                    )}
                    
                    {col.type === 'numeric' && (
                      <>
                        <div className="bg-white/5 rounded-lg p-2">
                          <span className="text-gray-400 block text-xs">Mean</span>
                          <span className="text-green-400 font-medium">{col.mean.toFixed(2)}</span>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2">
                          <span className="text-gray-400 block text-xs">Range</span>
                          <span className="text-blue-400 font-medium">{col.min} - {col.max}</span>
                        </div>
                      </>
                    )}
                    
                    {col.type === 'categorical' && (
                      <div className="bg-white/5 rounded-lg p-2">
                        <span className="text-gray-400 block text-xs">Unique</span>
                        <span className="text-purple-400 font-medium">{col.unique}</span>
                      </div>
                    )}
                  </div>
                  
                  {col.type === 'categorical' && col.topValues.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <span className="text-gray-400 text-xs block mb-2">Top values</span>
                      <div className="flex flex-wrap gap-2">
                        {col.topValues.slice(0, 3).map(([name, count], idx) => (
                          <span key={idx} className="px-3 py-1 bg-purple-500/10 text-purple-300 rounded-full text-xs border border-purple-400/20">
                            {name} ({count})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Visualizations */}
        {visualizations.length > 0 && (
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 mb-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-6 h-6 text-yellow-400" />
                <h2 className="text-2xl font-bold text-white">Visualizations</h2>
              </div>

              {/* Chart Type Selector */}
              <div className="flex items-center gap-2">
                <label htmlFor="chartType" className="text-gray-300 text-sm">Chart Type:</label>
                <select
                  id="chartType"
                  className="bg-white/10 border border-white/20 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 backdrop-blur-xl"
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value)}
                >
                  <option value="bar">Bar Chart</option>
                  <option value="line">Line Chart</option>
                  <option value="histogram">Histogram</option>
                  <option value="pie">Pie Chart</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              {visualizations.map((viz, i) => (
                <div
                  key={viz.id || i}
                  className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-white text-lg">{viz.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      viz.dataType === 'numeric'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                        : 'bg-pink-500/20 text-pink-300 border border-pink-400/30'
                    }`}>
                      {viz.dataType}
                    </span>
                  </div>
                  {renderChart(viz)}
                </div>
              ))}
            </div>
          </div>
        )}


        {/* Q&A Section */}
        {data && (
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl border border-white/20 shadow-2xl p-6 md:p-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <MessageSquare className="w-6 h-6 text-blue-400" />
              <h2 className="text-2xl font-bold text-white">Ask Questions</h2>
            </div>
            
            <div className="flex gap-3 mb-6">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !qaLoading && answerQuestion()}
                placeholder="e.g., What's the average price? or What are the top categories?"
                className="flex-1 px-5 py-4 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-xl transition-all"
                disabled={qaLoading}
              />
              <button
                onClick={answerQuestion}
                disabled={qaLoading}
                className="relative px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {qaLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Thinking...
                  </div>
                ) : (
                  'Ask'
                )}
              </button>
            </div>

            {answer && (
              <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-400/30 rounded-xl p-6 animate-fade-in">
                <p className="text-white whitespace-pre-line text-lg leading-relaxed">{answer.text}</p>
                {answer.chart && (
                  <div className="mt-6 backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6">
                    <h4 className="font-semibold text-white mb-4">{answer.chart.title}</h4>
                    {renderChart(answer.chart)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Fixed Footer */}
      <footer className="fixed bottom-0 left-0 w-full text-center text-gray-400 text-sm py-3 border-t border-white/10 backdrop-blur-md bg-black/30 z-50">
        <p>
          © {new Date().getFullYear()} <span className="text-white font-semibold">CSV Analyzer</span> · 
          Crafted with 💙 by <span className="text-purple-400 font-medium">Nuru Labs</span> · 
          Powered by <span className="text-pink-400 font-medium">AI</span>
        </p>
      </footer>

      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        
        .delay-1000 {
          animation-delay: 1s;
        }
        
        .delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}