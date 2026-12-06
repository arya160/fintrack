from prometheus_client import Counter


TRANSACTIONS_CREATED = Counter(
    "fintrack_transactions_created_total",
    "Total number of successfully created financial transactions",
    ["type"],
)