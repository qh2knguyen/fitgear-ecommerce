package com.ecommerce.payment.infrastructure.simulation;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class QueryFaultSimulatorTest {

    /** A clock the test moves forward. */
    static final class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-12-12T10:00:00Z");

        void advance(Duration d) {
            now = now.plus(d);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    private final MutableClock clock = new MutableClock();

    @Test
    void startsWithTheConfiguredFaultAndDefaults() {
        assertThat(new QueryFaultSimulator(new QueryFaultProperties(null, null), clock).current())
                .isEqualTo(new QueryFaultSimulator.Fault(QueryFaultMode.NONE, 5000, null));
        assertThat(new QueryFaultSimulator(new QueryFaultProperties(QueryFaultMode.SLOW, 1200L), clock).current())
                .isEqualTo(new QueryFaultSimulator.Fault(QueryFaultMode.SLOW, 1200, null));
    }

    @Test
    void rejectsNegativeDelay() {
        assertThatThrownBy(() -> new QueryFaultProperties(QueryFaultMode.SLOW, -1L))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void faultWithDurationTurnsBackToNoneWhenOver() {
        QueryFaultSimulator simulator = new QueryFaultSimulator(new QueryFaultProperties(null, null), clock);

        simulator.activate(QueryFaultMode.ERROR, null, Duration.ofSeconds(15));
        clock.advance(Duration.ofSeconds(14));
        assertThat(simulator.current().mode()).isEqualTo(QueryFaultMode.ERROR);
        assertThat(simulator.current().until()).isEqualTo(Instant.parse("2026-12-12T10:00:15Z"));

        clock.advance(Duration.ofSeconds(1));
        assertThat(simulator.current()).isEqualTo(new QueryFaultSimulator.Fault(QueryFaultMode.NONE, 5000, null));
    }

    @Test
    void faultWithoutDurationLastsUntilChanged() {
        QueryFaultSimulator simulator = new QueryFaultSimulator(new QueryFaultProperties(null, null), clock);

        simulator.activate(QueryFaultMode.SLOW, 300L, null);
        clock.advance(Duration.ofDays(1));
        assertThat(simulator.current()).isEqualTo(new QueryFaultSimulator.Fault(QueryFaultMode.SLOW, 300, null));

        simulator.activate(QueryFaultMode.NONE, null, Duration.ofSeconds(5));
        assertThat(simulator.current()).isEqualTo(new QueryFaultSimulator.Fault(QueryFaultMode.NONE, 5000, null));
    }
}
