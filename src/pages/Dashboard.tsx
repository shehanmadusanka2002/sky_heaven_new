/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import CustomerList from "../components/CustomerList";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import MonthlyBalanceChart from "../components/Chart";
import dayjs from "dayjs";
import { Download } from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [fullSummary, setFullSummary] = useState<any>(null); // New state for chart (all years)
  const [year, setYear] = useState(new Date().getFullYear());
  const user_id = localStorage.getItem("user_id");
  const currentMonth = dayjs().format("YYYY-MM");
  const chartRef = useRef<HTMLDivElement>(null); // Reference to the chart for scrolling
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    // Retrieve user role from localStorage during component mount
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      setUserRole(storedRole);
    }
  }, []);

  useEffect(() => {
    // Method 1: Using window.scrollTo
    window.scrollTo(0, 0);

    // Method 2: Using scrollIntoView on the document body
    document.body.scrollIntoView({ behavior: "auto", block: "start" });

    // Method 3: Reset scroll position directly
    window.scroll({
      top: 0,
      left: 0,
      behavior: "auto",
    });

    // Method 4: Add event listener for when the page is fully loaded
    const handleLoad = () => {
      window.scrollTo(0, 0);
    };
    window.addEventListener("load", handleLoad);

    return () => {
      window.removeEventListener("load", handleLoad);
    };
  }, []);
  // Helper function to calculate the total annual revenue for the selected year
  const calculateAnnualRevenue = () => {
    if (!summary) return 0;
    const months = Object.keys(summary).filter((month) =>
      month.startsWith(year.toString())
    );
    return months.reduce(
      (total, month) => total + summary[month].balance_due,
      0
    );
  };

  // Handle previous and next year navigation
  const handlePreviousYear = () => {
    setYear((prevYear) => prevYear - 1);
  };

  const handleNextYear = () => {
    setYear((prevYear) => prevYear + 1);
  };

  // Scroll the chart to make the current month centered horizontally
  const scrollToCurrentMonth = () => {
    if (chartRef.current) {
      const currentMonthElement = document.getElementById(currentMonth);
      if (currentMonthElement) {
        currentMonthElement.scrollIntoView({
          behavior: "smooth",
          inline: "center",
        });
      }
    }
  };

  // Function to generate an array of months between the oldest and newest entries in data
  const generateMonthsArray = (data: any) => {
    const allRegistrations = [...data.registerList, ...data.reservationList];
    if (allRegistrations.length === 0) return [];

    const earliest = dayjs(
      allRegistrations
        .map((entry: any) => dayjs(entry.depature_time || entry.departureTime))
        .sort((a: any, b: any) => (a.isBefore(b) ? -1 : 1))[0]
    );
    const latest = dayjs(
      allRegistrations
        .map((entry: any) => dayjs(entry.depature_time || entry.departureTime))
        .sort((a: any, b: any) => (a.isAfter(b) ? -1 : 1))[0]
    );

    const monthsArray = [];
    let current = earliest.startOf("month");

    while (current.isBefore(latest) || current.isSame(latest, "month")) {
      monthsArray.push(current.format("YYYY-MM"));
      current = current.add(1, "month");
    }

    return monthsArray;
  };

  // Function to calculate monthly summary for the selected year
  const calculateSummary = (data: any, selectedYear: number) => {
    const monthlySummary: any = {};
    const monthsArray = generateMonthsArray(data);

    monthsArray.forEach((month) => {
      if (month.startsWith(selectedYear.toString())) {
        monthlySummary[month] = {
          registrations: 0,
          reservations: 0,
          balance_due: 0,
        };
      }
    });

    const allRegistrations = [...data.registerList, ...data.reservationList];
    allRegistrations.forEach((entry: any) => {
      const departureMonth = dayjs(
        entry.depature_time || entry.departureTime
      ).format("YYYY-MM");
      if (departureMonth.startsWith(selectedYear.toString())) {
        if (!monthlySummary[departureMonth]) {
          monthlySummary[departureMonth] = {
            registrations: 0,
            reservations: 0,
            balance_due: 0,
          };
        }
        if (entry.rgst_id) {
          monthlySummary[departureMonth].registrations += 1;
        } else {
          monthlySummary[departureMonth].reservations += 1;
        }
        if (entry.revenue && entry.revenue.balance_due) {
          monthlySummary[departureMonth].balance_due +=
            entry.revenue.balance_due;
        }
      }
    });
    return monthlySummary;
  };

  // Function to calculate the full summary for all years (for chart)
  const calculateFullSummary = (data: any) => {
    const fullMonthlySummary: any = {};
    const monthsArray = generateMonthsArray(data);

    monthsArray.forEach((month) => {
      fullMonthlySummary[month] = {
        registrations: 0,
        reservations: 0,
        balance_due: 0,
      };
    });

    const allRegistrations = [...data.registerList, ...data.reservationList];
    allRegistrations.forEach((entry: any) => {
      const departureMonth = dayjs(
        entry.depature_time || entry.departureTime
      ).format("YYYY-MM");
      if (!fullMonthlySummary[departureMonth]) {
        fullMonthlySummary[departureMonth] = {
          registrations: 0,
          reservations: 0,
          balance_due: 0,
        };
      }
      if (entry.rgst_id) {
        fullMonthlySummary[departureMonth].registrations += 1;
      } else {
        fullMonthlySummary[departureMonth].reservations += 1;
      }
      if (entry.revenue && entry.revenue.balance_due) {
        fullMonthlySummary[departureMonth].balance_due +=
          entry.revenue.balance_due;
      }
    });
    return fullMonthlySummary;
  };

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(
        `/skyheaven-0.1/user/data/${user_id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setData(result);
        const monthlySummary = calculateSummary(result, year);
        setSummary(monthlySummary);
        const allYearSummary = calculateFullSummary(result);
        setFullSummary(allYearSummary);
      }
    };

    fetchData();
  }, [user_id, year]);

  const downloadCSV = () => {
    if (!summary) return;

    // CSV header
    let csvContent = "Month,Registrations,Reservations,Monthly Revenue (Rs)\n";

    // Add data rows
    Object.keys(summary).forEach((month) => {
      const monthData = summary[month];
      const formattedMonth = dayjs(month).format("MMMM YYYY");
      const row = [
        formattedMonth,
        monthData.registrations || 0,
        monthData.reservations || 0,
        monthData.balance_due?.toFixed(2) || 0,
      ].join(",");
      csvContent += row + "\n";
    });

    // Add total annual revenue
    csvContent += `\nTotal Annual Revenue,,,${calculateAnnualRevenue().toFixed(
      2
    )}`;

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `monthly_summary_${year}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const renderUserTable = () => {
    if (!summary || !summary[currentMonth])
      return <p>Loading current month data...</p>;

    return (
      <div className="mx-20 overflow-x-auto mb-20">
        <h2 className="text-xl font-extrabold text-gray-800 text-center mb-6">
          Current Month Summary
        </h2>
        <table className="min-w-full divide-y divide-gray-200 table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Month
              </th>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Registrations
              </th>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Reservations
              </th>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Monthly Revenue (Rs)
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr className="bg-blue-50 font-semibold text-sm">
              <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                {dayjs(currentMonth).format("MMMM YYYY")}
                <span className="ml-2 text-sm text-blue-900">(Current)</span>
              </td>
              <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                {summary[currentMonth]?.registrations || 0}
              </td>
              <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                {summary[currentMonth]?.reservations || 0}
              </td>
              <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                {summary[currentMonth]?.balance_due?.toFixed(2) || 0}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  const renderAdminTable = () => {
    if (!summary) return <p>Loading summary data...</p>;

    return (
      <div className="mx-20 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Month
              </th>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Registrations
              </th>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Reservations
              </th>
              <th className="px-4 py-2 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                Monthly Revenue (Rs)
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {Object.keys(summary).map((month) => {
              const isCurrentMonth = month === currentMonth;
              return (
                <tr
                  key={month}
                  className={`${
                    isCurrentMonth
                      ? "bg-blue-50 font-semibold"
                      : "hover:bg-gray-50"
                  } text-sm`}
                  id={month}
                >
                  <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                    {dayjs(month).format("MMMM YYYY")}
                    {isCurrentMonth && (
                      <span className="ml-2 text-sm text-blue-900">
                        (Current)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                    {summary[month]?.registrations || 0}
                  </td>
                  <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                    {summary[month]?.reservations || 0}
                  </td>
                  <td className="px-4 py-2 text-gray-900 whitespace-nowrap">
                    {summary[month]?.balance_due?.toFixed(2) || 0}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <h3 className="flex justify-end text-lg font-semibold text-gray-500">
          Total Annual Revenue:
          <h3 className="font-extrabold text-pink-600">
            Rs {calculateAnnualRevenue().toFixed(2)}
          </h3>
        </h3>
        <button
          onClick={downloadCSV}
          className="flex items-center gap-2 px-4 py-2 mt-4 text-sm font-bold text-white bg-green-600 rounded hover:bg-green-700"
        >
          <Download size={16} />
          Download CSV
        </button>
      </div>
    );
  };

  return (
    <div>
      <Navbar user_id={Number(user_id)} />
      <div className="flex justify-end gap-10 p-4 bg-gray-100 items-right" />
      <CustomerList searchTerm={""} />

      <div className="p-4 mt-10 bg-white rounded-lg shadow-lg">
        {userRole === "ADMIN" && (
          <div className="flex items-center justify-center gap-10 mt-20 mb-4">
            <button
              onClick={handlePreviousYear}
              className="px-3 py-1 text-sm font-bold text-white bg-gray-600 rounded hover:bg-gray-700"
            >
              Previous Year
            </button>
            <h2 className="text-xl font-extrabold text-gray-800">
              {year} Monthly Summary
            </h2>
            <button
              onClick={handleNextYear}
              className="px-3 py-1 text-sm font-bold text-white bg-gray-600 rounded hover:bg-gray-700"
            >
              Next Year
            </button>
          </div>
        )}

        {userRole === "ADMIN" ? renderAdminTable() : renderUserTable()}
      </div>

      {userRole === "ADMIN" && (
        <div className="p-4 my-20 bg-white rounded-lg" ref={chartRef}>
          <h2 className="mb-4 text-xl font-extrabold text-center text-gray-800">
            Over Time Revenue Chart
          </h2>
          {fullSummary && <MonthlyBalanceChart summary={fullSummary} />}
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Dashboard;
