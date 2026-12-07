import { useEffect, useState } from "react";
import {
  getPublishedProjects,
  getPublishedCertificates,
} from "./portfolioService";

function usePublishedData(fetchData) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const records = await fetchData();

        if (!cancelled) {
          setData(records);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Unable to load portfolio data."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [fetchData]);

  return { data, loading, error };
}

export function useProjects() {
  return usePublishedData(getPublishedProjects);
}

export function useCertificates() {
  return usePublishedData(getPublishedCertificates);
}