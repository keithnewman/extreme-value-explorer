# Generate JSON test fixtures from the original R implementation.
#
# The R package (https://github.com/keithnewman/extreme-value) is the reference
# implementation. This script fits every model to each test dataset using the
# original R6 classes and records the results, so the TypeScript port can be
# checked against them with Vitest.
#
# Usage (from this project's root folder):
#   Rscript --vanilla scripts/make-fixtures.R ../extreme.value
#
# Requires: R6, assertthat, tibble, dplyr, purrr, plotly, numDeriv, jsonlite
#
# Outputs, for each dataset and model: the fitted parameters, their log-likelihood,
# standard errors, the probability table and return levels. Where the R code has
# known bugs, corrected values are recorded too (see makeFixture).

args <- commandArgs(trailingOnly = TRUE)
rRepo <- if (length(args) >= 1) args[[1]] else "../extreme.value"
outDir <- "tests/fixtures"
stopifnot(dir.exists(file.path(rRepo, "R")), dir.exists(outDir))

suppressPackageStartupMessages({
  for (f in c("Dataset", "DataFromString", "DemoData", "EVModel",
              "RelativeFrequency", "Gumbel", "GEV", "Normal",
              "Exponential", "Gamma")) {
    source(file.path(rRepo, "R", paste0(f, ".R")))
  }
  library(jsonlite)
})

RETURN_PERIODS <- c(2, 10, 50, 100, 1000)

# Access an R6 object's private fields (only needed for the corrected values).
priv <- function(obj) obj$.__enclos_env__$private

# Return NULL instead of failing, so one problem doesn't stop the whole run.
safely <- function(expr) {
  tryCatch(suppressWarnings(expr), error = function(e) NULL)
}

describeDataset <- function(d) {
  x <- d$getData()
  q <- unname(quantile(x))
  list(
    values = x,
    sorted = d$sortData(),
    n = d$length(),
    mean = mean(x),
    sd = sd(x),
    quantiles = q,
    nclassFD = nclass.FD(x),
    pretty = pretty(x, n = 2 * nclass.FD(x))
  )
}

describeModel <- function(model, hasSE = TRUE, hasReturnLevelSE = TRUE) {
  tab <- suppressWarnings(model$tableOfProbabilities())
  theta <- safely(as.numeric(model$getFittedTheta()))
  out <- list(
    theta = theta,
    logLik = safely(model$logLikelihood(theta)),
    se = if (hasSE) safely(as.numeric(model$getSE())) else NULL,
    nlmCode = safely(priv(model)$nlmCode),
    table = list(
      x = tab$x,
      probability = tab[["Probability of exceeding x"]]
    ),
    returnLevels = lapply(RETURN_PERIODS, function(r) {
      list(
        r = r,
        level = safely(as.numeric(model$returnLevel(r))),
        se = if (hasReturnLevelSE) safely(as.numeric(model$returnLevelSE(r))) else NULL
      )
    })
  )
  # nlm's Hessian is only approximate, so also record standard errors from an
  # accurate Hessian (numDeriv, with Richardson extrapolation) at the same
  # parameter values, using the R code's own SE formulas.
  if (hasSE && !is.null(priv(model)$hess)) {
    p <- priv(model)
    # A step of 0.01% of each parameter (numDeriv's default of 10% is far too
    # big for a location of 100 000 with a scale of 100).
    p$hess <- numDeriv::hessian(model$logLikelihood, theta, negative = TRUE,
                                method.args = list(d = 1e-4))
    out$seAccurate <- safely(as.numeric(model$getSE()))
    if (hasReturnLevelSE) {
      out$returnLevelSEAccurate <- sapply(RETURN_PERIODS, function(r) {
        v <- safely(as.numeric(model$returnLevelSE(r)))
        if (is.null(v)) NA else v
      })
    }
  }
  out
}

makeFixture <- function(id, d) {
  rf <- RelativeFrequency$new(d)
  gumbel <- Gumbel$new(d)
  gev <- GEV$new(d)
  normal <- Normal$new(d)
  exponential <- Exponential$new(d)
  gamma <- Gamma$new(d)

  # Corrected values for two known bugs in the R code:
  # 1. RelativeFrequency$returnLevel indexes unsorted data; use sorted data.
  sorted <- d$sortData()
  n <- length(sorted)
  rfCorrected <- sapply(RETURN_PERIODS, function(r) sorted[n - ceiling(n / r) + 1])
  # 2. Normal$returnLevelSE returns SE(mu), SE(sigma); use the delta method.
  #    (Normal's Hessian already comes from numDeriv.)
  normalHinv <- solve(priv(normal)$hess)
  normalSECorrected <- sapply(RETURN_PERIODS, function(r) {
    del <- c(1, qnorm(1 - 1 / r))
    sqrt(drop(t(del) %*% normalHinv %*% del))
  })

  rfOut <- describeModel(rf, hasSE = FALSE, hasReturnLevelSE = FALSE)
  rfOut$theta <- NULL
  rfOut$nlmCode <- NULL
  rfOut$table$count <- sapply(rfOut$table$x, function(x) sum(d$getData() > x))
  rfOut$returnLevelsCorrected <- rfCorrected

  # 3. Gamma: when the shape is large, the Hessian is nearly singular and
  #    numerical Hessians are inaccurate, so use the exact inverse instead.
  gammaOut <- describeModel(gamma, hasReturnLevelSE = FALSE)
  a <- gammaOut$theta[1]
  b <- gammaOut$theta[2]
  k <- n * (a * trigamma(a) - 1)
  gammaOut$seAccurate <- c(sqrt(a / k), sqrt(b^2 * trigamma(a) / k))

  normalOut <- describeModel(normal, hasReturnLevelSE = FALSE)
  normalOut$returnLevelSEAccurate <- normalSECorrected

  list(
    id = id,
    dataset = describeDataset(d),
    models = list(
      RelativeFrequency = rfOut,
      Gumbel = describeModel(gumbel),
      GEV = describeModel(gev),
      Normal = normalOut,
      Exponential = describeModel(exponential),
      Gamma = gammaOut
    )
  )
}

writeFixture <- function(fixture) {
  path <- file.path(outDir, paste0(fixture$id, ".json"))
  write(toJSON(fixture, auto_unbox = TRUE, digits = NA, null = "null",
               pretty = TRUE),
        path)
  message("Wrote ", path)
}

slug <- function(name) gsub("[^a-z0-9]+", "-", tolower(name))

# The demo datasets
for (name in names(DemoData$private_fields$demodata)) {
  writeFixture(makeFixture(slug(name), DemoData$new(name)))
}

# Extra datasets: the vector from tests/testthat/test-dataset.R, and a tiny one
extra <- list(
  `testthat-vector` = c(15.1249777991325, 562.559191947099, 187.054758182469,
    166.797567508183, 372.414012585939, 52.9671161708165, 327.446575033221,
    34.7432562848553, 32.2776194661856, 240.330300283361, 902.901863789029,
    82.3148078118378, 167.169231106527, 14.6917511010543, 379.382771884507,
    486.192238496101, 194.784252893853, 20.426926901564, 0.723452074453235,
    201.312096080485, 316.600534355941, 649.840459661716, 53.1098395586014,
    350.660245299445, 411.993681897825, 156.863480922766, 38.9949292581082,
    133.529976126738, 218.199397426772, 31.9395031547174, 186.366850538143,
    5.03512034155473, 207.488336619031, 106.164490338415, 400.835157816714,
    296.755670093674, 343.193733588535, 249.001049103409, 12.78518862091,
    221.475008631799),
  tiny = c(4.2, 5.9, 3.1, 7.4, 5.0, 6.3, 4.8, 9.1)
)
for (id in names(extra)) {
  writeFixture(makeFixture(id, Dataset$new(extra[[id]], "units")))
}

# Parsing cases for manually entered text
parseInputs <- c(
  "1, 2, 3",
  "1.5;2.5;3.5",
  "4 5\n6\n\n7",
  "1, two, 3, , 4",
  "10,,20;;30  40",
  "-1.5, 2e3, 0.25"
)
parseCases <- lapply(parseInputs, function(s) {
  values <- suppressWarnings(as.numeric(strsplit(s, "[/,/;/ \n]+")[[1]]))
  list(input = s, values = values[!is.na(values)], dropped = sum(is.na(values)))
})
write(toJSON(parseCases, auto_unbox = TRUE, digits = NA, pretty = TRUE),
      file.path(outDir, "parse.json"))
message("Wrote ", file.path(outDir, "parse.json"))

# Reference values for the special functions, over a wide range of shapes
# (stdlib's gamma CDF was found to be inaccurate for shapes above ~1000).
grid <- expand.grid(shape = c(0.5, 2, 20, 100, 500, 1000, 5000, 3e4, 254575),
                    z = c(-2, -0.5, 0.01, 0.3, 1, 2.5, 5))
grid$x <- pmax(1e-3, grid$shape + grid$z * sqrt(grid$shape))
grid$upper <- pgamma(grid$x, grid$shape, 1, lower.tail = FALSE)
grid$lower <- pgamma(grid$x, grid$shape, 1)
grid$lgamma <- lgamma(grid$shape)
probs <- c(0.5, 0.9, 0.98, 0.99, 0.999)
special <- list(
  gamma = grid,
  gammaQuantile = do.call(rbind, lapply(c(0.5, 2, 20, 1000, 254575), function(a)
    data.frame(shape = a, p = probs, q = qgamma(probs, a, 1)))),
  normal = data.frame(p = probs, q = qnorm(probs), cdf = pnorm(qnorm(probs)))
)
write(toJSON(special, digits = NA, pretty = TRUE), file.path(outDir, "special.json"))
message("Wrote ", file.path(outDir, "special.json"))
