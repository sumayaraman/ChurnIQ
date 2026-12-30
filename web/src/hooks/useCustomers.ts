"use client";

import { useEffect, useState } from "react";
import type { CustomerRecord } from "@/types/churn";

let cachedCustomers: CustomerRecord[] | null = null;
let inflightPromise: Promise<CustomerRecord[]> | null = null;

async function fetchCustomers(): Promise<CustomerRecord[]> {
  if (cachedCustomers) return cachedCustomers;
  if (!inflightPromise) {
    inflightPromise = fetch("/data/customers.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load dataset (HTTP ${res.status})`);
        return res.json() as Promise<CustomerRecord[]>;
      })
      .then((data) => {
        cachedCustomers = data;
        return data;
      })
      .catch((err) => {
        inflightPromise = null;
        throw err;
      });
  }
  return inflightPromise;
}

export function useCustomers() {
  const [customers, setCustomers] = useState<CustomerRecord[]>(
    () => cachedCustomers ?? []
  );
  const [loading, setLoading] = useState<boolean>(!cachedCustomers);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (cachedCustomers) {
      setCustomers(cachedCustomers);
      setLoading(false);
      return;
    }

    fetchCustomers()
      .then((data) => {
        if (!active) return;
        setCustomers(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load customer data.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { customers, loading, error };
}
