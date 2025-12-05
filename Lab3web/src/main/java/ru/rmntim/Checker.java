package ru.rmntim;

public class Checker {
    public static boolean isHit(float x, float y, float r) {
        return checkRectangle(x, y, r) || checkTriangle(x, y, r) || checkCircle(x, y, r);
    }

    private static boolean checkRectangle(float x, float y, float r) {
        return x >= -r && x <= 0 && y >= 0 && y <= r;
    }

    private static boolean checkTriangle(float x, float y, float r) {
        return x >= -r/2 && x <= 0 && y >= -r/2 && y <= 0 && y >= x - r/2;
    }

    private static boolean checkCircle(float x, float y, float r) {
        return x >= 0 && y >= 0 && (x*x + y*y) <= r*r;
    }
}