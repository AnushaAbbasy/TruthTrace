import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  Star,
  Trash2,
  Upload,
  UploadCloud,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/mockData';
import { ParsedCsvRow, ProductAnalysis, ProductCategory } from '../data/types';
import {
  buildSampleCsvContent,
  parseReviewsCsv,
  triggerFileDownload,
} from '../utils/formatters';

export function AnalyzeReviewsPage() {
  const { submitAnalysis, pushToast } = useAppContext();

  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState<ProductCategory | ''>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileLabel, setFileLabel] = useState('');
  const [previewRows, setPreviewRows] = useState<ParsedCsvRow[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [completedProduct, setCompletedProduct] = useState<ProductAnalysis | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processCsvFile = (file: File) => {
    setValidationError(null);
    setUploadSuccess(null);
    setCompletedProduct(null);

    const lowerName = file.name.toLowerCase();
    const isCsv = lowerName.endsWith('.csv') || file.type === 'text/csv';
    if (!isCsv) {
      setSelectedFile(null);
      setFileLabel('');
      setPreviewRows([]);
      setValidationError(
        `Invalid file format ("${file.name}"). Please upload a UTF-8 encoded .csv file.`
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setValidationError('File exceeds the 5 MB preview limit. Please upload a smaller CSV sample.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = parseReviewsCsv(content);
      if (result.error) {
        setSelectedFile(null);
        setFileLabel('');
        setPreviewRows([]);
        setValidationError(result.error);
        return;
      }
      setSelectedFile(file);
      setFileLabel(file.name);
      setPreviewRows(result.rows);
      setUploadSuccess(
        `Parsed ${result.rows.length} review rows from "${file.name}". Ready to run simulated analysis.`
      );
    };
    reader.onerror = () => {
      setValidationError('Unable to read the selected file. Please try again.');
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processCsvFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processCsvFile(file);
  };

  const handleLoadSample = () => {
    const csv = buildSampleCsvContent();
    const result = parseReviewsCsv(csv);
    setValidationError(null);
    setCompletedProduct(null);
    if (!productName.trim()) setProductName('StudioBeat Wireless Headphones');
    if (!category) setCategory('Audio & Headphones');
    setSelectedFile(null);
    setFileLabel('sample_product_reviews.csv');
    setPreviewRows(result.rows);
    setUploadSuccess(
      `Loaded ${result.rows.length} sample reviews into the preview table. Click "Analyze Reviews" to simulate processing.`
    );
  };

  const handleUploadButton = () => {
    setValidationError(null);
    if (!fileLabel || previewRows.length === 0) {
      fileInputRef.current?.click();
      return;
    }
    setIsUploading(true);
    window.setTimeout(() => {
      setIsUploading(false);
      setUploadSuccess(
        `"${fileLabel}" (${previewRows.length} rows) staged locally. Ready for analysis.`
      );
      pushToast({
        type: 'info',
        title: 'Dataset staged',
        description: `${previewRows.length} review rows are loaded and validated.`,
      });
    }, 350);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFileLabel('');
    setPreviewRows([]);
    setUploadSuccess(null);
    setValidationError(null);
    setCompletedProduct(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setCompletedProduct(null);

    if (!productName.trim()) {
      setValidationError('Please enter a product name before starting the analysis.');
      return;
    }
    if (!category) {
      setValidationError('Please select a product category.');
      return;
    }
    if (previewRows.length === 0) {
      setValidationError('Please upload a valid CSV file (or load the sample dataset) first.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const created = await submitAnalysis({
        productName: productName.trim(),
        category,
        fileName: fileLabel || selectedFile?.name || 'uploaded_reviews.csv',
        rows: previewRows,
      });
      setCompletedProduct(created);
      setUploadSuccess(null);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Something went wrong while running the simulation.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Analyze Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Upload a customer review CSV dataset to preview rows and simulate a product analysis report.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                'truthtrace_sample_reviews.csv',
                buildSampleCsvContent(),
                'text/csv;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download Sample CSV
          </button>
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-2 text-xs font-medium text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Load Sample Dataset
          </button>
        </div>
      </div>

      {/* Transparent simulation notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200/80 dark:border-blue-900/70 bg-blue-50/60 dark:bg-blue-950/30 px-4 py-3 text-xs text-blue-900 dark:text-blue-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-700 dark:text-blue-400" />
        <p className="leading-relaxed">
          <span className="font-semibold">Frontend simulation mode:</span> CSV parsing and dataset preview run locally in your browser. Submitting the form simulates upload and keyword-based screening until connected to the planned Python FastAPI and MySQL backend (<code className="font-mono text-[11px]">POST /api/v1/analyses</code>).
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Form inputs & dropzone */}
        <div className="lg:col-span-5 space-y-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Product & Dataset Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              All fields are required to create a product analysis record.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="product-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Product Name
              </label>
              <input
                id="product-name"
                type="text"
                value={productName}
                onChange={(e) => {
                  setProductName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g., Auralis Pro ANC Headphones"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Product Category
              </label>
              <select
                id="product-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ProductCategory | '');
                  if (validationError) setValidationError(null);
                }}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">Select a category...</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Review Dataset (CSV)
              </span>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`mt-1.5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                <UploadCloud
                  className={`h-8 w-8 ${
                    isDragging ? 'text-blue-600' : 'text-slate-400 dark:text-slate-500'
                  }`}
                  strokeWidth={1.6}
                />
                <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                  Drag and drop your CSV file here, or click to browse
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Required column: <code className="font-mono">review_text</code> (optional: <code className="font-mono">reviewer, rating, title, date</code>). Max 5 MB.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>

              {fileLabel && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {fileLabel}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      · {previewRows.length} rows
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearFile}
                    aria-label="Remove uploaded CSV"
                    className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Feedback messages */}
          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {completedProduct && (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-xs text-emerald-900 dark:text-emerald-200">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Analysis simulation complete
              </div>
              <p className="mt-1.5 leading-relaxed">
                <strong>{completedProduct.name}</strong> ({completedProduct.totalReviews} rows,{' '}
                {completedProduct.suspiciousCount} flagged as Potentially Suspicious) is now saved in your dashboard, Review Explorer, and Reports.
              </p>
              <Link
                to={`/products/${completedProduct.id}`}
                className="mt-3 inline-flex items-center gap-1.5 font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-900 dark:text-emerald-300"
              >
                Open Product Analysis Report
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleUploadButton}
              disabled={isUploading || isAnalyzing}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 whitespace-nowrap"
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload File
            </button>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze Reviews'
              )}
            </button>
          </div>
        </div>

        {/* Preview table */}
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Dataset Preview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Inspect parsed review rows before running analysis
              </p>
            </div>
            {previewRows.length > 0 && (
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                {previewRows.length} row(s) loaded
              </span>
            )}
          </div>

          {previewRows.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <FileSpreadsheet className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" strokeWidth={1.4} />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                No CSV dataset loaded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Drop a CSV file on the left or click &ldquo;Load Sample Dataset&rdquo; to preview structured customer reviews right away.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Reviewer</th>
                    <th className="px-4 py-3 text-center">Rating</th>
                    <th className="px-4 py-3">Review Text</th>
                    <th className="px-4 py-3 whitespace-nowrap">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {previewRows.map((row) => (
                    <tr key={row.rowNumber} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 text-xs text-slate-400 tabular-nums align-top">
                        {row.rowNumber}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap align-top">
                        {row.reviewer}
                      </td>
                      <td className="px-4 py-3 text-center align-top">
                        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-900 dark:text-white tabular-nums">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {row.rating}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 align-top max-w-md">
                        <p className="font-medium text-slate-800 dark:text-slate-100">{row.title}</p>
                        <p className="mt-0.5 leading-relaxed">{row.text}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap align-top">
                        {row.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
