"use client";

interface NpsScoreSelectorProps {
  value: number | null;
  onChange: (score: number) => void;
}

const scoreColors: Record<number, string> = {
  0: "bg-red-600",
  1: "bg-red-500",
  2: "bg-red-400",
  3: "bg-orange-500",
  4: "bg-orange-400",
  5: "bg-yellow-500",
  6: "bg-yellow-400",
  7: "bg-lime-400",
  8: "bg-lime-500",
  9: "bg-green-500",
  10: "bg-green-600",
};

export default function NpsScoreSelector({
  value,
  onChange,
}: NpsScoreSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        How likely are you to recommend the Retirement App to a colleague?{" "}
        <span className="text-red-500">*</span>
      </label>
      <div className="flex gap-1.5 sm:gap-2">
        {Array.from({ length: 11 }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            className={`
              w-10 h-10 sm:w-12 sm:h-12 rounded-lg font-semibold text-sm sm:text-base
              transition-all duration-150
              ${
                value === i
                  ? `${scoreColors[i]} text-white ring-2 ring-offset-2 ring-gray-400 scale-110`
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }
            `}
          >
            {i}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-1 text-xs text-gray-400">
        <span>Not likely</span>
        <span>Very likely</span>
      </div>
    </div>
  );
}
