import { useCallback, useEffect, useState } from "react";
import { useSession } from "./session";
export function useResource<T>(path: string | null) {
  const { api, identity } = useSession();
  const [version, setVersion] = useState(0);
  const key = [path, identity.token, identity.journeyId].join("|");
  const [record, setRecord] = useState<{
    key: string;
    version: number;
    data: T | null;
    error: string | null;
  }>({ key: "", version: -1, data: null, error: null });
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api<T>(path, "GET", undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setRecord({ key, version, data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setRecord({ key, version, data: null, error: error.message });
      });
    return () => controller.abort();
  }, [api, path, key, version]);
  const setData = useCallback(
    (data: T | null) => setRecord({ key, version, data, error: null }),
    [key, version],
  );
  return {
    data: record.key === key ? record.data : null,
    setData,
    loading:
      Boolean(path) && (record.key !== key || record.version !== version),
    error:
      record.key === key && record.version === version ? record.error : null,
    reload,
  };
}
