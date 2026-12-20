from pydantic import BaseModel, Field


class Group(BaseModel):
    count: int = Field(gt=0)
    mean_charges: float
    median_charges: float
    std_charges: float


class ModelSummary(BaseModel):
    n: int
    r2: float
    adjusted_r2: float
    smoke: float


class CostBin(BaseModel):
    lower: int
    upper: int
    smokers: int
    non_smokers: int


class Overview(BaseModel):
    total: int = Field(gt=0)
    mean_bmi: float
    mean_charges: float
    median_charges: float
    distribution: list[CostBin]
    smokers: Group
    non_smokers: Group
    confidence_interval: tuple[float, float]
    z: float
    main: ModelSummary
    extended: ModelSummary
    deduplicated: ModelSummary
