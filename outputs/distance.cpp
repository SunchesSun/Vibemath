#include <algorithm>
#include <bitset>
#include <cstdint>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <vector>

constexpr int maxSide = 30;
using GridMask = std::bitset<maxSide * maxSide>;
using Permutation = std::vector<int>;

int swapDistance(Permutation source, const Permutation& target) {
    int distance = 0;
    for (int i = 0; i < static_cast<int>(source.size()); ++i) {
        if (source[i] != target[i]) {
            auto match = std::find(source.begin() + i + 1, source.end(), target[i]);
            std::iter_swap(source.begin() + i, match);
            ++distance;
        }
    }
    return distance;
}

class DistanceSearch {
public:
    DistanceSearch(int side, int radius)
        : n(side), radius(radius), gridSize(n * n), hyperbolas(n + 1, Permutation(n)),
          lines(gridSize * gridSize), first(n), second(n), visited(radius + 1),
          completions(radius + 1) {
        for (int x = 0; x < n; ++x) {
            for (int y = 0; y < n; ++y) {
                hyperbolas[(x + 1) * (y + 1) % (n + 1)][x] = y;
            }
        }
        for (int a = 0; a < gridSize; ++a) {
            for (int b = 0; b < a; ++b) {
                GridMask mask;
                for (int c = 0; c < gridSize; ++c) {
                    const int dx = b / n - a / n;
                    const int dy = b % n - a % n;
                    if (c != a && c != b && dx * (c % n - a % n) == dy * (c / n - a / n)) {
                        mask.set(c);
                    }
                }
                lines[a * gridSize + b] = lines[b * gridSize + a] = mask;
            }
        }
    }

    void run() {
        // Reflection in the horizontal axis takes parameter a to n + 1 - a.
        for (int a = 1; a <= n / 2; ++a) {
            first = hyperbolas[a];
            searchFirst(a, 0, 0, {}, {});
        }
        std::cout << "n=" << n << " radius=" << radius << '\n';
        for (int d = 0; d <= radius; ++d) {
            std::cout << "distance=" << d << " first=" << visited[d]
                      << " completions=" << completions[d] << '\n';
        }
        // Every total cost below 2*r+2 has a first distance at most r after relabeling.
        const int lower = std::min(best, 2 * radius + 2);
        std::cout << "lower_bound=" << lower;
        if (best != std::numeric_limits<int>::max()) {
            std::cout << " upper_bound=" << best;
            if (best == lower) std::cout << " exact=" << best;
        }
        std::cout << '\n';
    }

private:
    int n, radius, gridSize;
    std::vector<Permutation> hyperbolas;
    std::vector<GridMask> lines;
    Permutation first, second;
    std::vector<int> columns = Permutation(n);
    std::vector<std::uint32_t> allowedRows = std::vector<std::uint32_t>(n);
    std::vector<std::uint64_t> visited, completions;
    int best = std::numeric_limits<int>::max();

    const GridMask& line(int a, int b) const { return lines[a * gridSize + b]; }

    void searchFirst(int a, int x, int distance, GridMask points, const GridMask& blocked) {
        if (x == n) {
            ++visited[distance];
            prepareSecond(a, distance, points, blocked);
            return;
        }
        const int end = distance == radius ? x + 1 : n;
        // Fixing the next target value by one swap splits a cycle whenever it moves a value.
        for (int j = x; j < end; ++j) {
            const int point = x * n + first[j];
            if (blocked.test(point)) continue;
            std::swap(first[x], first[j]);
            GridMask nextBlocked = blocked;
            for (int i = 0; i < x; ++i) {
                nextBlocked |= line(point, i * n + first[i]);
            }
            points.set(point);
            searchFirst(a, x + 1, distance + (j != x), points, nextBlocked);
            points.reset(point);
            std::swap(first[x], first[j]);
        }
    }

    void prepareSecond(int a, int distance, const GridMask& points, const GridMask& blocked) {
        std::vector<int> choices(n, 0);
        for (int x = 0; x < n; ++x) {
            std::uint32_t available = 0;
            for (int y = 0; y < n; ++y) {
                const int point = x * n + y;
                if (!points.test(point) && !blocked.test(point)) {
                    available |= std::uint32_t{1} << y;
                    ++choices[x];
                }
            }
            if (available == 0) return;
            columns[x] = x;
            allowedRows[x] = available;
        }
        std::sort(columns.begin(), columns.end(), [&](int x, int y) { return choices[x] < choices[y]; });
        searchSecond(a, 0, distance, points, 0);
    }

    void searchSecond(int a, int depth, int distance, GridMask points,
                      std::uint32_t usedRows) {
        if (depth == n) {
            ++completions[distance];
            for (int b = 1; b <= n; ++b) {
                if (b != a) best = std::min(best, distance + swapDistance(hyperbolas[b], second));
            }
            return;
        }
        const int x = columns[depth];
        const std::uint32_t available = allowedRows[x] & ~usedRows;
        for (int y = 0; y < n; ++y) {
            const std::uint32_t row = std::uint32_t{1} << y;
            if (!(available & row)) continue;
            const int point = x * n + y;
            // The column masks cover two first points. Check lines through two second points here.
            bool conflict = false;
            for (int i = 0; i < depth && !conflict; ++i) {
                const int previous = columns[i];
                conflict = (line(point, previous * n + second[previous]) & points).any();
            }
            if (conflict) continue;
            second[x] = y;
            points.set(point);
            searchSecond(a, depth + 1, distance, points, usedRows | row);
            points.reset(point);
        }
    }
};

int main(int argc, char** argv) {
    try {
        if (argc != 3) throw std::invalid_argument("usage: distance n radius (n + 1 prime)");
        const int n = std::stoi(argv[1]);
        const int radius = std::stoi(argv[2]);
        if (n < 2 || n > maxSide || n % 2 || radius < 0 || radius >= n) {
            throw std::invalid_argument("expected even n in [2, 30] and radius in [0, n)");
        }
        for (int divisor = 2; divisor * divisor <= n + 1; ++divisor) {
            if ((n + 1) % divisor == 0) throw std::invalid_argument("n + 1 must be prime");
        }
        DistanceSearch(n, radius).run();
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
