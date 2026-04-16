import SurveyForm from "@/components/survey/SurveyForm";

export default function SurveyPage() {
  const now = new Date();
  const monthName = now.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-4 pt-12 sm:pt-20">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Retirement Org Feedback
          </h1>
          <p className="text-gray-500 mt-1">{monthName}</p>
        </div>
        <SurveyForm />
      </div>
    </div>
  );
}
