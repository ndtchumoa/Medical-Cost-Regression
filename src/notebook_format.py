"""Vietnamese display conventions for the four analysis notebooks."""
import pandas as pd

TERMS = {"intercept": "Hệ số chặn", "age": "Tuổi", "bmi": "BMI",
         "smoke": "Hút thuốc", "children": "Số người phụ thuộc"}
GROUPS = {"yes": "Hút thuốc", "no": "Không hút thuốc"}
STATS = {"size": "Số hồ sơ", "mean": "Trung bình (USD)",
         "median": "Trung vị (USD)", "std": "Độ lệch chuẩn (USD)"}


def fmt(value, digits=2):
    if pd.isna(value):
        return "—"
    return f"{value:,.{digits}f}".translate(str.maketrans(",.", ".,"))


def p_text(value):
    return "< 0,001" if value < .001 else fmt(value, 4)


def table(frame, digits=None):
    """Format a display copy only. Preserve original numeric precision."""
    result = frame.copy()
    for col in frame.select_dtypes(include="number"):
        default = 0 if pd.api.types.is_integer_dtype(frame[col]) else 2
        precision = (digits or {}).get(col, default)
        result[col] = frame[col].map(lambda x: fmt(x, precision))
    return result


def by_group(summary):
    return table(summary.rename(index=GROUPS, columns=STATS).rename_axis("Nhóm"))


def coefficients(fit):
    out = fit.coefficients.rename(index=TERMS).rename_axis("Tham số")
    out["p_value"] = out["p_value"].map(p_text)
    return table(out, {"t": 4}).rename(columns={
        "beta": "Ước lượng", "se": "Sai số chuẩn", "t": "t₀", "p_value": "Giá trị p",
        "lower": "Cận dưới 95%", "upper": "Cận trên 95%",
    })
