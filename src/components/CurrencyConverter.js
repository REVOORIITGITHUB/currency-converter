import React, { useState, useEffect } from "react";
import "./CurrencyConverter.css";

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("INR");
  const [currencies, setCurrencies] = useState([
    "USD",
    "EUR",
    "GBP",
    "JPY",
    "AUD",
    "CAD",
    "CHF",
    "CNY",
    "SEK",
    "NZD",
    "INR",
  ]); // Default currencies if API fails
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch currency list on load
  useEffect(() => {
    setIsLoading(true);
    // Try both API endpoints
    const apiPromises = [
      fetch("https://api.exchangerate.host/symbols"),
      fetch("https://open.exchangerate-api.com/v6/latest"),
    ];

    Promise.any(apiPromises)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch currency data");
        return res.json();
      })
      .then((data) => {
        const currencyList = Object.keys(data.symbols);
        setCurrencies(currencyList);
        setFromCurrency("USD"); // default
        setToCurrency("INR"); // default
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Currency to country code mapping
  const countryCodes = {
    USD: "us",
    EUR: "eu",
    GBP: "gb",
    JPY: "jp",
    AUD: "au",
    CAD: "ca",
    CHF: "ch",
    CNY: "cn",
    SEK: "se",
    NZD: "nz",
    INR: "in",
    SGD: "sg",
    HKD: "hk",
    NOK: "no",
    DKK: "dk",
    BRL: "br",
    MXN: "mx",
    ZAR: "za",
    TRY: "tr",
    RUB: "ru",
    KRW: "kr",
    PHP: "ph",
    MYR: "my",
    THB: "th",
    IDR: "id",
  };

  const convert = async () => {
    if (!amount || isNaN(amount)) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`
      );
      if (!res.ok) throw new Error("Failed to fetch rates");
      const data = await res.json();
      setResult((amount * data.rates[toCurrency]).toFixed(2));
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  return (
    <div className="converter-container">
      <h1>Currency Converter</h1>

      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Enter amount"
        min="0"
        step="0.01"
      />

      <div className="currency-selectors">
        <select
          value={fromCurrency}
          onChange={(e) => setFromCurrency(e.target.value)}
          disabled={isLoading}
        >
          <option value="">Select Currency</option>
          {currencies.map((cur) => (
            <option key={cur} value={cur}>
              <span className="currency-option">
                <img
                  className="flag-icon"
                  src={`https://flagcdn.com/16x12/${
                    countryCodes[cur] || "xx"
                  }.png`}
                  alt={`${cur} flag`}
                  onError={(e) => (e.target.style.display = "none")}
                />
                {cur} -{" "}
                {countryCodes[cur]
                  ? new Intl.DisplayNames(["en"], { type: "region" }).of(
                      countryCodes[cur].toUpperCase()
                    )
                  : "Unknown"}
              </span>
            </option>
          ))}
        </select>

        <select
          value={toCurrency}
          onChange={(e) => setToCurrency(e.target.value)}
          disabled={isLoading}
        >
          <option value="">Select Currency</option>
          {currencies.map((cur) => (
            <option key={cur} value={cur}>
              <span className="currency-option">
                <img
                  className="flag-icon"
                  src={`https://flagcdn.com/16x12/${
                    countryCodes[cur] || "xx"
                  }.png`}
                  alt={`${cur} flag`}
                  onError={(e) => (e.target.style.display = "none")}
                />
                {cur} -{" "}
                {countryCodes[cur]
                  ? new Intl.DisplayNames(["en"], { type: "region" }).of(
                      countryCodes[cur].toUpperCase()
                    )
                  : "Unknown"}
              </span>
            </option>
          ))}
        </select>
        <button
          className="swap-btn"
          onClick={swapCurrencies}
          disabled={isLoading}
        >
          ⇄
        </button>
        <div className="rate-limit">Using ExchangeRate-API</div>
      </div>

      <button
        className="convert-btn"
        onClick={convert}
        disabled={isLoading || !amount || !fromCurrency || !toCurrency}
      >
        {isLoading ? "Converting..." : "Convert"}
      </button>

      {error && (
        <div className="error" style={{ color: "red", fontWeight: "bold" }}>
          Error: {error} - Using default currencies
        </div>
      )}

      {result && !isLoading && (
        <div className="result">
          {amount} {fromCurrency} = {result} {toCurrency}
        </div>
      )}
    </div>
  );
}
