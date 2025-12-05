package ru.rmntim.jsf.bean;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import jakarta.faces.application.FacesMessage;
import jakarta.faces.context.FacesContext;
import jakarta.faces.view.ViewScoped;
import jakarta.inject.Inject;
import jakarta.inject.Named;
import jakarta.json.bind.Jsonb;
import jakarta.json.bind.JsonbBuilder;
import java.io.Serializable;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;
import ru.rmntim.Checker;
import ru.rmntim.jsf.model.PointResult;
import ru.rmntim.jsf.service.ResultService;

@Named("pointFormBean")
@ViewScoped
public class PointFormBean implements Serializable {

    private static final List<Double> X_OPTIONS = List.of(-3d, -2d, -1d, 0d, 1d, 2d, 3d, 4d, 5d);
    private static final List<Double> R_OPTIONS = List.of(1d, 1.5d, 2d, 2.5d, 3d);

    private static final DecimalFormat NUMBER_FORMAT;
    static {
        DecimalFormatSymbols symbols = DecimalFormatSymbols.getInstance(Locale.US);
        symbols.setDecimalSeparator('.');
        NUMBER_FORMAT = new DecimalFormat("0.###", symbols);
    }

    private Double x;
    private Double y;
    private Double r;
    private Double canvasX;
    private Double canvasY;

    private transient Jsonb jsonb;

    @Inject
    private ResultsBean resultsBean;

    @Inject
    private ResultService resultService;

    @PostConstruct
    public void initDefaults() {
        x = 0d;
        y = 0d;
        r = 2d;
    }

    @PreDestroy
    public void closeJsonb() {
        if (jsonb != null) {
            try {
                jsonb.close();
            } catch (Exception ex) {
            }
        }
    }

    public List<Double> getXOptions() {
        return X_OPTIONS;
    }

    public List<Double> getROptions() {
        return R_OPTIONS;
    }


    public String formatNumber(Double value) {
        if (value == null) {
            return "";
        }
        synchronized (NUMBER_FORMAT) {
            return NUMBER_FORMAT.format(value);
        }
    }

    public Double getX() {
        return x;
    }

    public void setX(Double x) {
        this.x = x;
    }

    public Double getY() {
        return y;
    }

    public void setY(Double y) {
        this.y = y;
    }

    public Double getR() {
        return r;
    }

    public void setR(Double r) {
        this.r = r;
    }

    public Double getCanvasX() {
        return canvasX;
    }

    public void setCanvasX(Double canvasX) {
        this.canvasX = canvasX;
    }

    public Double getCanvasY() {
        return canvasY;
    }

    public void setCanvasY(Double canvasY) {
        this.canvasY = canvasY;
    }

    public void submit() {
        try {
            ensureInputsValid();
            PointResult saved = computeAndPersist(x, y, r);
            resultsBean.add(saved);
            addInfoMessage("Точка проверена", buildResultMessage(saved));
        } catch (IllegalArgumentException ex) {
            FacesContext.getCurrentInstance().validationFailed();
            addErrorMessage("Некорректные данные", ex.getMessage());
        }
    }

    public void clear() {
        resultService.deleteAll();
        resultsBean.clear();
        addInfoMessage("История очищена", "Все результаты удалены.");
    }

    public void handleCanvasClick() {
        try {
            if (canvasX == null || canvasY == null) {
                throw new IllegalArgumentException("Некорректные координаты из canvas");
            }

            Double localX = clampToOptions(canvasX, X_OPTIONS);
            Double localY = canvasY;

            if (r == null) {
                throw new IllegalArgumentException("Сначала выберите радиус R.");
            }

            if (localX == null || !X_OPTIONS.contains(localX)) {
                throw new IllegalArgumentException("X должен принадлежать множеству допустимых значений.");
            }
            if (localY == null || localY < -3d || localY > 3d) {
                throw new IllegalArgumentException("Y должен находиться в диапазоне −3 … 3.");
            }
            if (r == null || !R_OPTIONS.contains(r)) {
                throw new IllegalArgumentException("R должен принадлежать множеству допустимых значений.");
            }

            PointResult saved = computeAndPersist(localX, localY, r);
            resultsBean.add(saved);
            addInfoMessage("Точка добавлена", buildResultMessage(saved));
        } catch (IllegalArgumentException ex) {
            FacesContext.getCurrentInstance().validationFailed();
            addWarnMessage("Координаты не обработаны", ex.getMessage());
        }
    }

    public void onXChanged() {
        if (x == null || !X_OPTIONS.contains(x)) {
            x = 0d;
        }
    }

    public void onRadiusChanged() {
        if (r == null || !R_OPTIONS.contains(r)) {
            r = 2d;
        }
    }

    public String getResultsJson() {
        List<PointResult> entries = resultsBean.getEntries();
        if (entries.isEmpty()) {
            return "[]";
        }

        List<GraphPoint> points = entries.stream()
                .map(result -> new GraphPoint(result.getX(), result.getY(), result.getR(), result.isHit(), 
                    result.getCreatedAt() != null ? result.getCreatedAt().toString() : "", 
                    result.getExecutionMicros()))
                .collect(Collectors.toCollection(ArrayList::new));

        return jsonb().toJson(points);
    }

    public String getXOptionsJson() {
        return jsonb().toJson(X_OPTIONS);
    }

    private void ensureInputsValid() {
        if (x == null || !X_OPTIONS.contains(x)) {
            throw new IllegalArgumentException("X должен принадлежать множеству допустимых значений.");
        }
        if (y == null || y < -3d || y > 3d) {
            throw new IllegalArgumentException("Y должен находиться в диапазоне −3 … 3.");
        }
        if (r == null || !R_OPTIONS.contains(r)) {
            throw new IllegalArgumentException("R должен принадлежать множеству допустимых значений.");
        }
    }

    private PointResult computeAndPersist(Double x, Double y, Double r) {
        long start = System.nanoTime();
        boolean hit = Checker.isHit(x.floatValue(), y.floatValue(), r.floatValue());
        long elapsedMicros = Math.max(1, (System.nanoTime() - start) / 1000);

        PointResult result = PointResult.create(
                x,
                y,
                r,
                hit,
                elapsedMicros,
                LocalDateTime.now()
        );

        return resultService.save(result);
    }

    private String buildResultMessage(PointResult result) {
        return String.format(
                Locale.forLanguageTag("ru"),
                "Точка (%.3f; %.3f) при R=%.2f — %s",
                result.getX(),
                result.getY(),
                result.getR(),
                result.isHit() ? "попадание" : "промах"
        );
    }

    private void addInfoMessage(String summary, String detail) {
        FacesContext.getCurrentInstance().addMessage(null,
                new FacesMessage(FacesMessage.SEVERITY_INFO, summary, detail));
    }

    private void addWarnMessage(String summary, String detail) {
        FacesContext.getCurrentInstance().addMessage(null,
                new FacesMessage(FacesMessage.SEVERITY_WARN, summary, detail));
    }

    private void addErrorMessage(String summary, String detail) {
        FacesContext.getCurrentInstance().addMessage(null,
                new FacesMessage(FacesMessage.SEVERITY_ERROR, summary, detail));
    }

    private Jsonb jsonb() {
        if (jsonb == null) {
            jsonb = JsonbBuilder.create();
        }
        return jsonb;
    }

    private Double clampToOptions(Double value, List<Double> options) {
        return options.stream()
                .min((a, b) -> Double.compare(Math.abs(a - value), Math.abs(b - value)))
                .orElse(value);
    }

    public static record GraphPoint(double x, double y, double r, boolean hit, String currentTime, long workTime) {}
}
