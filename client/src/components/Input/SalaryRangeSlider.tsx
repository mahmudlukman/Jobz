import { useState } from "react";

interface SalaryRangeSliderProps {
  filters?: {
    minSalary?: number;
    maxSalary?: number;
  };
  handleFilterChange: (
    key: "minSalary" | "maxSalary",
    value: number | "",
  ) => void;
}

const SalaryRangeSlider = ({
  filters,
  handleFilterChange,
}: SalaryRangeSliderProps) => {
  const [minSalary, setMinSalary] = useState(
    filters?.minSalary?.toString() || "",
  );
  const [maxSalary, setMaxSalary] = useState(
    filters?.maxSalary?.toString() || "",
  );
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Min Salary
          </label>
          <input
            type="number"
            placeholder="0"
            min="0"
            step="1000"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            value={minSalary || ""}
            onChange={({ target }) => setMinSalary(target.value)}
            onBlur={() =>
              handleFilterChange(
                "minSalary",
                minSalary ? parseInt(minSalary) : "",
              )
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Max Salary
          </label>
          <input
            type="number"
            placeholder="No limit"
            min="0"
            step="1000"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            value={maxSalary || ""}
            onChange={({ target }) => setMaxSalary(target.value)}
            onBlur={() =>
              handleFilterChange(
                "maxSalary",
                maxSalary ? parseInt(maxSalary) : "",
              )
            }
          />
        </div>
      </div>

      {/* Display current range */}
      {minSalary || maxSalary ? (
        <div className="text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded">
          Range: {minSalary ? `$${minSalary.toLocaleString()}` : "$0"} -{" "}
          {maxSalary ? `$${maxSalary.toLocaleString()}` : "No limit"}
        </div>
      ) : null}
    </div>
  );
};

export default SalaryRangeSlider;
