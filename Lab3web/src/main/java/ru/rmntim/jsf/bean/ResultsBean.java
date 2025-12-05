package ru.rmntim.jsf.bean;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.inject.Named;
import java.io.Serializable;
import java.util.Collections;
import java.util.LinkedList;
import java.util.List;
import ru.rmntim.jsf.model.PointResult;
import ru.rmntim.jsf.service.ResultService;

@Named("resultsBean")
@ApplicationScoped
public class ResultsBean implements Serializable {

    @Inject
    private ResultService resultService;

    private final List<PointResult> entries = new LinkedList<>();
    private volatile boolean loaded = false;

    private void ensureLoaded() {
        if (!loaded) {
            synchronized (this) {
                if (!loaded) {
                    try {
                        entries.clear();
                        entries.addAll(resultService.findAll());
                        loaded = true;
                    } catch (Exception e) {
                        loaded = true;
                    }
                }
            }
        }
    }

    public List<PointResult> getEntries() {
        ensureLoaded();
        return Collections.unmodifiableList(entries);
    }

    public void add(PointResult entry) {
        ensureLoaded();
        entries.removeIf(e -> e.getId() != null && e.getId().equals(entry.getId()));
        entries.add(0, entry);
    }

    public void clear() {
        entries.clear();
        loaded = false;
    }
}
